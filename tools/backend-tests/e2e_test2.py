"""
End-to-end test of: extra case photos (+AI using them), search party, police-family messages.
Creates ONLY its own "TEST" records and deletes ONLY those. The test case is in the
Arabian Sea, so no real phone gets a "missing" alert.
usage: python e2e_test2.py <backend folder> <photos folder: case.jpg, found.jpg, found2.jpg>
"""
import asyncio, sys, uuid, time
sys.stdout.reconfigure(encoding="utf-8")
from datetime import datetime, timezone

sys.path.insert(0, sys.argv[1])
import httpx
from app import config, supabase_client as db

PHOTOS = sys.argv[2]
BASE = config.SUPABASE_URL.rstrip('/')
now = lambda: datetime.now(timezone.utc).isoformat()


async def upload(c, bucket, path, file):
    with open(file, 'rb') as f:
        r = await c.post(f"{BASE}/storage/v1/object/{bucket}/{path}", headers=db._headers({"Content-Type": "image/jpeg"}), content=f.read())
    r.raise_for_status()


async def get(c, table, q):
    r = await c.get(f"{BASE}/rest/v1/{table}?{q}", headers=db._headers()); r.raise_for_status(); return r.json()


async def delete(c, table, q):
    r = await c.delete(f"{BASE}/rest/v1/{table}?{q}", headers=db._headers()); r.raise_for_status()


async def wait_for(desc, check, timeout=330):
    start = time.time()
    while time.time() - start < timeout:
        try:
            res = await check()
        except httpx.HTTPError:
            res = None
        if res:
            print(f"  ✔ {desc} ({int(time.time() - start)} s)"); return res
        await asyncio.sleep(5)
    print(f"  ✘ {desc}: not done after {timeout} s"); return None


async def main():
    case_id, photo_id, found_id, msg_id = (str(uuid.uuid4()) for _ in range(4))
    async with httpx.AsyncClient(timeout=30) as c:
        admin = (await get(c, 'profiles', 'select=id&role=eq.admin&limit=1'))[0]['id']
        paths = {'case': f"{admin}/e2e-{case_id}.jpg", 'extra': f"{admin}/e2e-{photo_id}.jpg", 'found': f"{admin}/e2e-{found_id}.jpg"}
        try:
            print("1. Test case (Arabian Sea) + an EXTRA photo")
            await upload(c, 'case-photos', paths['case'], f"{PHOTOS}/case.jpg")
            await db.insert('missing_persons', [{'id': case_id, 'reported_by': admin, 'full_name': 'TEST Person (auto test)',
                'age': 30, 'gender': 'female', 'photo_path': paths['case'], 'last_seen_at': now(),
                'last_seen_lat': 10.0, 'last_seen_lng': 65.0, 'status': 'active', 'verified_at': now()}])
            await upload(c, 'case-photos', paths['extra'], f"{PHOTOS}/found.jpg")
            await db.insert('case_photos', [{'id': photo_id, 'case_id': case_id, 'photo_path': paths['extra'], 'added_by': admin}])
            await wait_for("AI made the fingerprint of the EXTRA photo",
                           lambda: get(c, 'case_photo_faces', f'select=photo_id&photo_id=eq.{photo_id}&embedding=not.is.null'))
            emb = await db.rpc('case_embeddings', {'p_case': case_id})
            print(f"  >> the case now has {len(emb)} face fingerprints (main + extra)")

            print("2. Found person with a THIRD photo of the same face")
            await upload(c, 'found-photos', paths['found'], f"{PHOTOS}/found2.jpg")
            await db.insert('found_persons', [{'id': found_id, 'reported_by': admin, 'photo_path': paths['found'], 'lat': 10.01, 'lng': 65.01,
                                               'description': 'TEST report (auto test)'}])
            rows = await wait_for("AI checked the found person",
                                  lambda: get(c, 'found_persons', f'select=*&id=eq.{found_id}&face_checked_at=not.is.null'))
            if rows:
                print(f"  >> matched the test case: {rows[0]['match_case_id'] == case_id}, score {rows[0]['match_score']}")

            print("3. Search party")
            await db.insert('search_checks', [{'case_id': case_id, 'user_id': admin, 'lat': 10.003, 'lng': 65.002}])
            areas = await get(c, 'search_checks', f'select=id&case_id=eq.{case_id}')
            vols = await db.rpc('search_volunteers', {'p_case': case_id})
            print(f"  ✔ searched areas: {len(areas)}, volunteers today: {vols}")

            print("4. Police message -> family notification")
            await db.insert('case_messages', [{'id': msg_id, 'case_id': case_id, 'sender_id': None, 'from_police': True,
                                               'body': 'TEST: we are checking the CCTV near the station (auto test).'}])
            await wait_for("family was notified of the police message",
                           lambda: get(c, 'case_messages', f'select=id&id=eq.{msg_id}&notified_at=not.is.null'))
        finally:
            print("5. Cleaning up")
            await delete(c, 'found_persons', f'id=eq.{found_id}')
            await delete(c, 'alert_log', f'case_id=eq.{case_id}')
            await delete(c, 'missing_persons', f'id=eq.{case_id}')   # also removes its photos rows, searches, messages
            await c.request("DELETE", f"{BASE}/storage/v1/object/case-photos", headers=db._headers(), json={"prefixes": [paths['case'], paths['extra']]})
            await c.request("DELETE", f"{BASE}/storage/v1/object/found-photos", headers=db._headers(), json={"prefixes": [paths['found']]})
            left = await get(c, 'missing_persons', f'select=id&id=eq.{case_id}')
            print("  ✔ test data removed" if not left else "  ✘ test case still there")

asyncio.run(main())
