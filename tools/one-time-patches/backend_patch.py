import os, sys
os.chdir(sys.argv[1])  # backend/app

# ---------------- face_jobs.py ----------------
p = 'face_jobs.py'; s = open(p, encoding='utf-8').read()
s = s.replace('''     (police see it as "🤖 Face match: 83%")
"""''', '''     (police see it as "🤖 Face match: 83%")
  3. "Found someone" photos -> compute the face, compare with every active
     missing case, save the best match (and re-check open reports when a
     new missing case appears)
"""''', 1)

new_funcs = '''

LIKELY_MATCH = 0.70


async def _best_case_match(embedding_text: str):
    """The active missing case whose face is closest, and how close (0..1)."""
    rows = await db.rpc("match_case_faces", {"p_embedding": embedding_text, "p_limit": 1}) or []
    if not rows:
        return None, None
    return rows[0]["case_id"], round(float(rows[0]["similarity"]), 3)


async def process_found_photos(limit: int = 10) -> int:
    rows = await db.rpc("found_needing_faces", {"p_limit": limit}) or []
    for r in rows:
        values = {"face_checked_at": _now(), "face_error": None}
        try:
            photo = await db.download_photo("found-photos", r["photo_path"])
            found = await asyncio.to_thread(faces.get_embeddings, photo)
            if not found:
                values["face_error"] = "no face found in the photo"
            else:
                emb = faces.to_pgvector(found[0])
                await db.upsert("found_faces", {"found_id": r["found_id"], "embedding": emb, "computed_at": _now()},
                                on_conflict="found_id")
                case_id, score = await _best_case_match(emb)
                values["match_case_id"] = case_id
                values["match_score"] = score
                if score is not None and score >= LIKELY_MATCH:
                    values["status"] = "matched"
        except Exception as e:
            log.exception("Found photo %s failed", r["found_id"])
            values["face_error"] = f"could not process photo: {e}"[:300]
        await db.update_by_id("found_persons", r["found_id"], values)
    return len(rows)


async def recheck_found(limit: int = 20) -> int:
    """A new missing case appeared: compare open found reports again."""
    rows = await db.rpc("found_needing_recheck", {"p_limit": limit}) or []
    for r in rows:
        values = {"face_checked_at": _now()}
        case_id, score = await _best_case_match(r["embedding"])
        if case_id:
            values["match_case_id"] = case_id
            values["match_score"] = score
            if score is not None and score >= LIKELY_MATCH:
                values["status"] = "matched"
        await db.update_by_id("found_persons", r["found_id"], values)
    return len(rows)
'''
marker = '\n\nasync def run_face_jobs_once() -> dict:'
assert marker in s
s = s.replace(marker, new_funcs + marker, 1)
old = '''    sightings_done = await process_sighting_photos()
    if cases_done or sightings_done:
        log.info("Face jobs: %d case photos, %d sighting photos", cases_done, sightings_done)
    return {"case_photos_processed": cases_done, "sighting_photos_processed": sightings_done}'''
assert old in s
s = s.replace(old, '''    sightings_done = await process_sighting_photos()
    found_done = await process_found_photos()
    rechecked = await recheck_found()
    if cases_done or sightings_done or found_done or rechecked:
        log.info("Face jobs: %d case, %d sighting, %d found photos, %d rechecked",
                 cases_done, sightings_done, found_done, rechecked)
    return {"case_photos_processed": cases_done, "sighting_photos_processed": sightings_done,
            "found_photos_processed": found_done, "found_rechecked": rechecked}''')
open(p, 'w', encoding='utf-8').write(s)

# ---------------- alerts.py ----------------
p = 'alerts.py'; s = open(p, encoding='utf-8').read()
s += '''


async def run_sighting_notices_once() -> dict:
    """
    Family updates: when someone reports a sighting, tell the family who
    registered the case (once per sighting).
    """
    if not db.is_configured():
        return {"error": "Supabase is not configured."}
    rows = await db.rpc("pending_sighting_notices", {"p_limit": 200}) or []
    if not rows:
        return {"sightings": 0, "push_sent": 0}

    messages = [{
        "token": r["fcm_token"],
        "title": f"👀 Someone reported seeing {r['full_name']}",
        "body": "The police have the details and are checking it now.",
        "url": f"{config.APP_URL}/case/{r['case_id']}",
        "tag": f"sighting-{r['sighting_id']}",
    } for r in rows if r.get("fcm_token")]
    results = await asyncio.to_thread(push.send_many, messages) if messages else []

    ids = sorted({r["sighting_id"] for r in rows})
    await db.rpc("mark_sighting_notified", {"p_ids": ids})
    summary = {"sightings": len(ids), "push_sent": sum(1 for x in results if x["ok"])}
    log.info("Sighting notices: %s", summary)
    return summary


async def run_match_notices_once() -> dict:
    """
    "Found someone" matches: when the AI finds a likely match (70%+), tell
    every police/admin phone and the person who registered the found person.
    """
    if not db.is_configured():
        return {"error": "Supabase is not configured."}
    rows = await db.rpc("pending_match_notices", {"p_limit": 200}) or []
    if not rows:
        return {"matches": 0, "push_sent": 0}

    messages = []
    for r in rows:
        if not r.get("fcm_token"):
            continue
        pct = round(float(r["score"]) * 100)
        if r["for_finder"]:
            messages.append({
                "token": r["fcm_token"],
                "title": "🔎 Possible match for the person you found",
                "body": f"They may be {r['full_name']} ({pct}% face match). Police have been told.",
                "url": f"{config.APP_URL}/found-someone",
                "tag": f"found-{r['found_id']}",
            })
        else:
            messages.append({
                "token": r["fcm_token"],
                "title": f"🔎 Found person may be {r['full_name']}",
                "body": f"{pct}% face match with a registered missing person. Please check.",
                "url": f"{config.APP_URL}/police/found",
                "tag": f"found-{r['found_id']}",
            })
    results = await asyncio.to_thread(push.send_many, messages) if messages else []

    ids = sorted({r["found_id"] for r in rows})
    await db.rpc("mark_match_notified", {"p_ids": ids})
    summary = {"matches": len(ids), "push_sent": sum(1 for x in results if x["ok"])}
    log.info("Match notices: %s", summary)
    return summary
'''
open(p, 'w', encoding='utf-8').write(s)

# ---------------- main.py ----------------
p = 'main.py'; s = open(p, encoding='utf-8').read()
a = '''            ("found", alerts.run_found_notices_once),  # "has been found" notifications'''
assert a in s
s = s.replace(a, a + '''
            ("sightings", alerts.run_sighting_notices_once),  # tell the family about new sightings
            ("matches", alerts.run_match_notices_once),       # "found someone" likely matches''', 1)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
