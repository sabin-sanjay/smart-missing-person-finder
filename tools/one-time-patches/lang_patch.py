import os, sys
os.chdir(sys.argv[1])  # backend/app

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# helper: read rows from a table
edit('supabase_client.py', [(
'''async def insert(table: str, rows: list[dict], on_conflict: str | None = None) -> None:''',
'''async def select(table: str, query: str) -> list[dict]:
    """Read rows, e.g. select('alert_subscriptions', 'select=fcm_token,language&language=neq.en')."""
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.get(f"{config.SUPABASE_URL}/rest/v1/{table}?{query}", headers=_headers())
        r.raise_for_status()
        return r.json()


async def insert(table: str, rows: list[dict], on_conflict: str | None = None) -> None:''')])

edit('alerts.py', [
("from . import config, push, sms\n", "from . import config, messages, push, sms\n"),
# language lookup helper + translated push text
('''def _time_ago(iso_text: str) -> str:
    seen = datetime.fromisoformat(iso_text.replace("Z", "+00:00"))
    minutes = int((datetime.now(timezone.utc) - seen).total_seconds() // 60)
    if minutes < 60:''',
'''async def _languages() -> dict[str, str]:
    """push token -> language, for every phone that chose a language other than English."""
    try:
        rows = await db.select("alert_subscriptions", "select=fcm_token,language&language=neq.en&fcm_token=not.is.null")
        return {r["fcm_token"]: r["language"] for r in rows}
    except Exception:
        return {}  # (before supabase/013 is run there is no language column: use English)


def _minutes_since(iso_text: str) -> int:
    seen = datetime.fromisoformat(iso_text.replace("Z", "+00:00"))
    return int((datetime.now(timezone.utc) - seen).total_seconds() // 60)


def _time_ago(iso_text: str) -> str:
    seen = datetime.fromisoformat(iso_text.replace("Z", "+00:00"))
    minutes = int((datetime.now(timezone.utc) - seen).total_seconds() // 60)
    if minutes < 60:'''),
('''def _push_text(r: dict) -> dict:
    name = r["full_name"] + (f", {r['age']}" if r.get("age") is not None else "")
    place = f" near {r['last_seen_address']}" if r.get("last_seen_address") else ""
    return {
        "token": r["fcm_token"],
        "title": f"🚨 Missing: {name}",
        "body": (
            f"Last seen {_time_ago(r['last_seen_at'])}{place}, {r['distance_km']:.1f} km from you. "
            "Tap to see the photo or report a sighting."
        ),''',
'''def _push_text(r: dict, lang: str = "en") -> dict:
    name = r["full_name"] + (f", {r['age']}" if r.get("age") is not None else "")
    place = messages.text("near", lang, place=r["last_seen_address"]) if r.get("last_seen_address") else ""
    return {
        "token": r["fcm_token"],
        "title": messages.text("alert_title", lang, name=name),
        "body": messages.text("alert_body", lang, ago=messages.time_ago(_minutes_since(r["last_seen_at"]), lang),
                              place=place, km=f"{r['distance_km']:.1f}"),'''),
('''        push_rows = [r for r in rows if r.get("fcm_token")]
        results = await asyncio.to_thread(push.send_many, [_push_text(r) for r in push_rows])''',
'''        push_rows = [r for r in rows if r.get("fcm_token")]
        langs = await _languages()
        results = await asyncio.to_thread(push.send_many, [_push_text(r, langs.get(r["fcm_token"], "en")) for r in push_rows])'''),
# found
('''    with_phone = [r for r in rows if r.get("fcm_token")]
    messages = [{
        "token": r["fcm_token"],
        "title": f"🎉 {r['full_name']} has been found",
        "body": "Thank you for helping. Alerts for this case have stopped.",''',
'''    with_phone = [r for r in rows if r.get("fcm_token")]
    langs = await _languages()
    msgs = [{
        "token": r["fcm_token"],
        "title": messages.text("found_title", langs.get(r["fcm_token"]), name=r["full_name"]),
        "body": messages.text("found_body", langs.get(r["fcm_token"])),'''),
('''    } for r in with_phone]
    results = await asyncio.to_thread(push.send_many, messages) if messages else []

    # Mark every case as announced''',
'''    } for r in with_phone]
    results = await asyncio.to_thread(push.send_many, msgs) if msgs else []

    # Mark every case as announced'''),
# sightings
('''    messages = [{
        "token": r["fcm_token"],
        "title": f"👀 Someone reported seeing {r['full_name']}",
        "body": "The police have the details and are checking it now.",
        "url": f"{config.APP_URL}/case/{r['case_id']}",
        "tag": f"sighting-{r['sighting_id']}",
    } for r in rows if r.get("fcm_token")]
    results = await asyncio.to_thread(push.send_many, messages) if messages else []''',
'''    langs = await _languages()
    msgs = [{
        "token": r["fcm_token"],
        "title": messages.text("sighting_title", langs.get(r["fcm_token"]), name=r["full_name"]),
        "body": messages.text("sighting_body", langs.get(r["fcm_token"])),
        "url": f"{config.APP_URL}/case/{r['case_id']}",
        "tag": f"sighting-{r['sighting_id']}",
    } for r in rows if r.get("fcm_token")]
    results = await asyncio.to_thread(push.send_many, msgs) if msgs else []'''),
# matches
('''    messages = []
    for r in rows:
        if not r.get("fcm_token"):
            continue
        pct = round(float(r["score"]) * 100)
        if r["for_finder"]:
            messages.append({
                "token": r["fcm_token"],
                "title": "🔎 Possible match for the person you found",
                "body": f"They may be {r['full_name']} ({pct}% face match). Police have been told.",''',
'''    langs = await _languages()
    msgs = []
    for r in rows:
        if not r.get("fcm_token"):
            continue
        pct = round(float(r["score"]) * 100)
        lang = langs.get(r["fcm_token"])
        if r["for_finder"]:
            msgs.append({
                "token": r["fcm_token"],
                "title": messages.text("match_finder_title", lang),
                "body": messages.text("match_finder_body", lang, name=r["full_name"], pct=pct),'''),
('''        else:
            messages.append({
                "token": r["fcm_token"],
                "title": f"🔎 Found person may be {r['full_name']}",
                "body": f"{pct}% face match with a registered missing person. Please check.",''',
'''        else:
            msgs.append({
                "token": r["fcm_token"],
                "title": messages.text("match_police_title", lang, name=r["full_name"]),
                "body": messages.text("match_police_body", lang, pct=pct),'''),
('''    results = await asyncio.to_thread(push.send_many, messages) if messages else []

    ids = sorted({r["found_id"] for r in rows})''',
'''    results = await asyncio.to_thread(push.send_many, msgs) if msgs else []

    ids = sorted({r["found_id"] for r in rows})'''),
])
print('ok')
