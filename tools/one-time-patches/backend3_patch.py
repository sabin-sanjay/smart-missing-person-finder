import os, sys
os.chdir(sys.argv[1])  # backend/app

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---------- config: how long before a "still missing" reminder ----------
c = open('config.py', encoding='utf-8').read()
c += '''

# "Still missing" reminder: minutes after approval (and between reminders).
# 1440 = once a day. For a quick demo you can set e.g. REMINDER_AFTER_MIN=5 in .env
REMINDER_AFTER_MIN = int(os.getenv("REMINDER_AFTER_MIN", "1440"))
'''
if 'import os' not in c:
    c = 'import os\n' + c
open('config.py', 'w', encoding='utf-8').write(c)

# ---------- reminder texts ----------
s = open('messages.py', encoding='utf-8').read()
adds = {
    'en': ('"⏳ Still missing: {name}"', '"Missing for {days} day(s). Please keep an eye out and share the poster."'),
    'hi': ('"⏳ अभी भी लापता: {name}"', '"{days} दिन से लापता। कृपया नज़र रखें और पोस्टर शेयर करें।"'),
    'ta': ('"⏳ இன்னும் காணவில்லை: {name}"', '"{days} நாட்களாகக் காணவில்லை. தொடர்ந்து கவனியுங்கள், சுவரொட்டியைப் பகிருங்கள்."'),
    'ml': ('"⏳ ഇപ്പോഴും കാണാനില്ല: {name}"', '"{days} ദിവസമായി കാണാനില്ല. ശ്രദ്ധിക്കുക, പോസ്റ്റർ പങ്കിടുക."'),
    'te': ('"⏳ ఇంకా కనిపించలేదు: {name}"', '"{days} రోజులుగా కనిపించడం లేదు. దయచేసి గమనిస్తూ ఉండండి, పోస్టర్ పంచుకోండి."'),
}
for lang, (title, body) in adds.items():
    marker = f'    "{lang}": {{\n'
    assert marker in s
    s = s.replace(marker, marker + f'        "reminder_title": {title},\n        "reminder_body": {body},\n', 1)
open('messages.py', 'w', encoding='utf-8').write(s)

# ---------- reminder round ----------
a = open('alerts.py', encoding='utf-8').read()
a += '''


async def run_reminder_round_once() -> dict:
    """
    "Still missing" reminders: once a day (REMINDER_AFTER_MIN), everyone who
    already got an alert for an open case gets a short reminder.
    """
    if not db.is_configured():
        return {"error": "Supabase is not configured."}
    try:
        rows = await db.rpc("pending_reminders", {"p_after_minutes": config.REMINDER_AFTER_MIN, "p_limit": 500}) or []
    except Exception:
        return {"cases": 0}  # before supabase/016
    if not rows:
        return {"cases": 0, "push_sent": 0}

    langs = await _languages()
    msgs = [{
        "token": r["fcm_token"],
        "title": messages.text("reminder_title", langs.get(r["fcm_token"]),
                               name=r["full_name"] + (f", {r['age']}" if r.get("age") is not None else "")),
        "body": messages.text("reminder_body", langs.get(r["fcm_token"]), days=r["days"]),
        "url": f"{config.APP_URL}/case/{r['case_id']}",
        "image": _photo_url(r.get("photo_path")),
        "tag": f"case-{r['case_id']}",
    } for r in rows if r.get("fcm_token")]
    results = await asyncio.to_thread(push.send_many, msgs) if msgs else []
    ids = sorted({r["case_id"] for r in rows})
    await db.rpc("mark_reminded", {"p_ids": ids})
    summary = {"cases": len(ids), "push_sent": sum(1 for x in results if x["ok"])}
    log.info("Reminders: %s", summary)
    return summary
'''
open('alerts.py', 'w', encoding='utf-8').write(a)

# ---------- main: reminder job + video endpoint ----------
edit('main.py', [
('''            ("messages", alerts.run_message_notices_once),    # police-family messages''',
'''            ("messages", alerts.run_message_notices_once),    # police-family messages
            ("reminders", alerts.run_reminder_round_once),    # daily "still missing" reminders'''),
("from . import alerts, config, face_jobs, faces, push\n", "from . import alerts, config, face_jobs, faces, push, video\n"),
])
m = open('main.py', encoding='utf-8').read()
m += '''


# ---------------------------------------------------------------------
# CCTV / video search (police and admin only)
# ---------------------------------------------------------------------
MAX_VIDEO_BYTES = 40 * 1024 * 1024   # 40 MB
_video_lock = asyncio.Lock()         # one video at a time: it's heavy work for a laptop


@app.post("/video/search")
async def video_search(case_id: str = Form(...), video_file: UploadFile = File(...),
                       authorization: str = Header(default="")):
    """
    Upload a short CCTV / phone video and a case: get back the moments where
    a face looks most like the missing person (checked against ALL photos of
    the case). The video is never stored.
    """
    user = await db.get_user_from_token(authorization.removeprefix("Bearer ").strip())
    if not user:
        raise HTTPException(401, "Please log in.")
    profile = await db.select("profiles", f"select=role&id=eq.{user['id']}")
    if not profile or profile[0]["role"] not in ("police", "admin"):
        raise HTTPException(403, "Video search is for police only.")
    _rate_limit(user["id"], max_per_minute=3)

    data = await video_file.read(MAX_VIDEO_BYTES + 1)
    if len(data) > MAX_VIDEO_BYTES:
        raise HTTPException(413, "Video is too large (max 40 MB). Please trim it to the important part.")

    rows = await db.rpc("case_embeddings", {"p_case": case_id}) or []
    case_embeddings = [faces.from_pgvector(r["embedding"]) for r in rows]
    if not case_embeddings:
        raise HTTPException(400, "This case has no clear face photo for the AI to compare with yet.")

    if _video_lock.locked():
        raise HTTPException(429, "Another video is being checked. Please try again in a minute.")
    async with _video_lock:
        try:
            result = await asyncio.to_thread(video.search_video, data, case_embeddings)
        except ValueError:
            raise HTTPException(400, "This file is not a readable video (try MP4).")
    return result
'''
m = m.replace("from fastapi import BackgroundTasks, FastAPI, File, Header, HTTPException, UploadFile",
              "from fastapi import BackgroundTasks, FastAPI, File, Form, Header, HTTPException, UploadFile")
open('main.py', 'w', encoding='utf-8').write(m)
print('ok')
