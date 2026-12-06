"""Create the Hugging Face Space, upload the backend code, and copy secrets
from backend/.env + the Firebase key file. Secrets go straight from this
computer to Hugging Face; they are never printed."""
import json
import sys
from pathlib import Path

from huggingface_hub import HfApi

BACKEND = Path(r"C:\Users\sabin sanjay\Documents\smart-missing-person-finder\backend")
SPACE = "sabinsanjay/missing-person-finder-api"

api = HfApi()

# 1. Read backend/.env into a dict
env = {}
for line in (BACKEND / ".env").read_text(encoding="utf-8").splitlines():
    line = line.strip()
    if line and not line.startswith("#") and "=" in line:
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip()

# 2. Create the Space (public so the app can call it; code only, secrets stay hidden)
api.create_repo(SPACE, repo_type="space", space_sdk="docker", exist_ok=True, private=False)
print("space ready:", SPACE)

# 3. Secrets (hidden) and variables (visible settings)
firebase_json = json.dumps(json.loads((BACKEND / "firebase-adminsdk.json").read_text(encoding="utf-8")))
secrets = {
    "SUPABASE_URL": env["SUPABASE_URL"],
    "SUPABASE_SECRET_KEY": env["SUPABASE_SECRET_KEY"],
    "CRON_SECRET": env["CRON_SECRET"],
    "FIREBASE_SERVICE_ACCOUNT_JSON": firebase_json,
}
variables = {
    "APP_URL": "http://localhost:5173",  # changed to the Netlify address later
    "EXPAND_TO_5KM_AFTER_MIN": "30",
    "EXPAND_TO_10KM_AFTER_MIN": "60",
    "ALERT_LOOP_SECONDS": "120",
    "FACE_DETECTOR": "opencv",
    "FACE_PRELOAD": "0",
    "SMS_PROVIDER": "log",
}
for k, v in secrets.items():
    if not v:
        sys.exit(f"missing value for {k} in backend/.env")
    api.add_space_secret(SPACE, k, v)
    print("secret set:", k)
for k, v in variables.items():
    api.add_space_variable(SPACE, k, v)
    print("variable set:", k, "=", v)

# 4. Upload only the code files (never .env, the key file, or .venv)
api.upload_folder(
    repo_id=SPACE,
    repo_type="space",
    folder_path=str(BACKEND),
    allow_patterns=["Dockerfile", "requirements.txt", "README.md", ".dockerignore", "app/*.py"],
    commit_message="Deploy backend",
)
print("uploaded. Files on the Space:")
for f in api.list_repo_files(SPACE, repo_type="space"):
    print("  ", f)
