import os, sys
os.chdir(sys.argv[1])  # backend/app

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---------- face_jobs: extra photos + compare sightings with every photo ----------
edit('face_jobs.py', [
('''                else:
                    case_embedding = faces.from_pgvector(r["case_embedding"])
                    # Several people in the photo? Keep the best match.
                    best = max(faces.similarity(case_embedding, e) for e in found)
                    values["face_match_score"] = round(best, 3)''',
'''                else:
                    # Compare with EVERY photo of the case (main + extra photos)
                    case_embeddings = [faces.from_pgvector(r["case_embedding"])]
                    try:
                        extra = await db.rpc("case_embeddings", {"p_case": r["case_id"]}) or []
                        case_embeddings = [faces.from_pgvector(x["embedding"]) for x in extra] or case_embeddings
                    except Exception:
                        pass  # before supabase/014: main photo only
                    # Several people in the photo? Keep the best match.
                    best = max(faces.similarity(c, e) for c in case_embeddings for e in found)
                    values["face_match_score"] = round(best, 3)'''),
('''

LIKELY_MATCH = 0.70''',
'''

async def process_extra_case_photos(limit: int = 10) -> int:
    """Extra photos added to a case: make their face fingerprints too."""
    try:
        rows = await db.rpc("case_photos_needing_faces", {"p_limit": limit}) or []
    except Exception:
        return 0  # before supabase/014
    for r in rows:
        embedding, error = None, None
        try:
            photo = await db.download_photo("case-photos", r["photo_path"])
            found = await asyncio.to_thread(faces.get_embeddings, photo)
            if found:
                embedding = faces.to_pgvector(found[0])
            else:
                error = "no face found in this photo"
        except Exception as e:
            log.exception("Extra case photo %s failed", r["photo_id"])
            error = f"could not process photo: {e}"[:300]
        await db.upsert("case_photo_faces",
                        {"photo_id": r["photo_id"], "case_id": r["case_id"], "embedding": embedding,
                         "error": error, "computed_at": _now()},
                        on_conflict="photo_id")
    return len(rows)


LIKELY_MATCH = 0.70'''),
('''    cases_done = await process_case_photos()
''', '''    cases_done = await process_case_photos()
    cases_done += await process_extra_case_photos()
'''),
])

# ---------- notification texts ----------
s = open('messages.py', encoding='utf-8').read()
adds = {
    'en': ('"💬 Police update about {name}"', '"💬 Message from {name}\'s family"'),
    'hi': ('"💬 {name} के बारे में पुलिस का संदेश"', '"💬 {name} के परिवार का संदेश"'),
    'ta': ('"💬 {name} பற்றி காவல்துறையின் செய்தி"', '"💬 {name} இன் குடும்பத்திடமிருந்து செய்தி"'),
    'ml': ('"💬 {name} നെക്കുറിച്ച് പോലീസിന്റെ സന്ദേശം"', '"💬 {name} ന്റെ കുടുംബത്തിൽ നിന്നുള്ള സന്ദേശം"'),
    'te': ('"💬 {name} గురించి పోలీసుల సందేశం"', '"💬 {name} కుటుంబం నుండి సందేశం"'),
}
for lang, (police, family) in adds.items():
    marker = f'    "{lang}": {{\n'
    assert marker in s, lang
    s = s.replace(marker, marker + f'        "msg_police_title": {police},\n        "msg_family_title": {family},\n', 1)
open('messages.py', 'w', encoding='utf-8').write(s)

# ---------- alerts: message notices ----------
s = open('alerts.py', encoding='utf-8').read()
s += '''


async def run_message_notices_once() -> dict:
    """
    Police-family messages: a police message goes to the family's phones,
    a family message goes to every police/admin phone (once per message).
    """
    if not db.is_configured():
        return {"error": "Supabase is not configured."}
    try:
        rows = await db.rpc("pending_message_notices", {"p_limit": 200}) or []
    except Exception:
        return {"messages": 0}  # before supabase/014
    if not rows:
        return {"messages": 0, "push_sent": 0}

    langs = await _languages()
    msgs = []
    for r in rows:
        if not r.get("fcm_token"):
            continue
        lang = langs.get(r["fcm_token"])
        key = "msg_police_title" if r["from_police"] else "msg_family_title"
        msgs.append({
            "token": r["fcm_token"],
            "title": messages.text(key, lang, name=r["full_name"]),
            "body": r["body"][:140],
            "url": f"{config.APP_URL}/{'case' if r['from_police'] else 'police/case'}/{r['case_id']}",
            "tag": f"msg-{r['case_id']}",
        })
    results = await asyncio.to_thread(push.send_many, msgs) if msgs else []
    ids = sorted({r["message_id"] for r in rows})
    await db.rpc("mark_message_notified", {"p_ids": ids})
    summary = {"messages": len(ids), "push_sent": sum(1 for x in results if x["ok"])}
    log.info("Message notices: %s", summary)
    return summary
'''
open('alerts.py', 'w', encoding='utf-8').write(s)

edit('main.py', [(
'''            ("matches", alerts.run_match_notices_once),       # "found someone" likely matches''',
'''            ("matches", alerts.run_match_notices_once),       # "found someone" likely matches
            ("messages", alerts.run_message_notices_once),    # police-family messages''')])
print('ok')
