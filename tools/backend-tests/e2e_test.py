"""
End-to-end test of the new features, using the backend's own access.
Creates ONLY its own test records (named "TEST ...") and deletes ONLY those.
The test case is placed in the Arabian Sea, so no real phone gets a "missing" alert.

usage: python e2e_test.py <backend folder> <folder with case.jpg and found.jpg>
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


async def upload(client, bucket, path, file):
    with open(file, 'rb') as f:
        r = await client.post(f"{BASE}/storage/v1/object/{bucket}/{path}",
                              headers=db._headers({"Content-Type": "image/jpeg"}), content=f.read())
    r.raise_for_status()


async def get(client, table, query):
    r = await client.get(f"{BASE}/rest/v1/{table}?{query}", headers=db._headers())
    r.raise_for_status()
    return r.json()


async def delete(client, table, query):
    r = await client.delete(f"{BASE}/rest/v1/{table}?{query}", headers=db._headers())
    r.raise_for_status()


async def remove_files(client, bucket, paths):
    await client.request("DELETE", f"{BASE}/storage/v1/object/{bucket}", headers=db._headers(),
                         json={"prefixes": paths})


async def wait_for(desc, check, timeout=240):
    start = time.time()
    while time.time() - start < timeout:
        try:
            result = await check()
        except httpx.HTTPError:
            result = None  # brief internet hiccup: try again
        if result:
            print(f"  ✔ {desc} ({int(time.time() - start)} s)")
            return result
        await asyncio.sleep(5)
    print(f"  ✘ {desc}: not done after {timeout} s")
    return None


async def main():
    case_id, found_id, sighting_id = str(uuid.uuid4()), str(uuid.uuid4()), str(uuid.uuid4())
    async with httpx.AsyncClient(timeout=30) as client:
        admin = (await get(client, 'profiles', 'select=id&role=eq.admin&limit=1'))[0]['id']
        case_path = f"{admin}/e2e-{case_id}.jpg"
        found_path = f"{admin}/e2e-{found_id}.jpg"
        try:
            print("1. Test missing case (Arabian Sea, so no real alerts)")
            await upload(client, 'case-photos', case_path, f"{PHOTOS}/case.jpg")
            await db.insert('missing_persons', [{
                'id': case_id, 'reported_by': admin, 'full_name': 'TEST Person (auto test)', 'age': 30,
                'gender': 'female', 'photo_path': case_path, 'last_seen_at': now(),
                'last_seen_lat': 10.0, 'last_seen_lng': 65.0, 'status': 'active', 'verified_at': now(),
            }])
            await wait_for("AI made the case's face fingerprint",
                           lambda: get(client, 'case_faces', f'select=embedding&case_id=eq.{case_id}&embedding=not.is.null'))

            print("2. Found-person report with a DIFFERENT photo of the same face")
            await upload(client, 'found-photos', found_path, f"{PHOTOS}/found.jpg")
            await db.insert('found_persons', [{
                'id': found_id, 'reported_by': admin, 'photo_path': found_path,
                'lat': 10.01, 'lng': 65.01, 'description': 'TEST report (auto test)',
            }])
            rows = await wait_for("AI checked the found person's photo",
                                  lambda: get(client, 'found_persons', f'select=*&id=eq.{found_id}&face_checked_at=not.is.null'))
            if rows:
                r = rows[0]
                matched = r['match_case_id'] == case_id
                print(f"  >> best match is the test case: {matched}, score {r['match_score']}, status {r['status']}, error {r['face_error']}")
                await wait_for("police + finder were notified of the likely match",
                               lambda: get(client, 'found_persons', f'select=id&id=eq.{found_id}&notified_at=not.is.null'), 120)

            print("3. Sighting of the test case -> family update")
            await db.insert('sightings', [{
                'id': sighting_id, 'case_id': case_id, 'lat': 10.02, 'lng': 65.02,
                'seen_at': now(), 'notes': 'TEST sighting (auto test)',
            }])
            await wait_for("family was notified about the sighting",
                           lambda: get(client, 'sightings', f'select=id&id=eq.{sighting_id}&family_notified_at=not.is.null'), 330)
        finally:
            print("4. Cleaning up the test data")
            await delete(client, 'found_persons', f'id=eq.{found_id}')
            await delete(client, 'sightings', f'id=eq.{sighting_id}')
            await delete(client, 'alert_log', f'case_id=eq.{case_id}')
            await delete(client, 'missing_persons', f'id=eq.{case_id}')
            await remove_files(client, 'case-photos', [case_path])
            await remove_files(client, 'found-photos', [found_path])
            left = await get(client, 'missing_persons', f'select=id&id=eq.{case_id}')
            print("  ✔ test data removed" if not left else "  ✘ test case still there")

asyncio.run(main())
