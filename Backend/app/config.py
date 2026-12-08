import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent          # .../Backend
FRONTEND_DIR = BASE_DIR.parent / "Frontend"
UPLOAD_DIR = BASE_DIR / "uploads" / "complaints"

load_dotenv(BASE_DIR / ".env")

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "campusplus")

DB_SSL = os.getenv("DB_SSL", "false").lower() in ("1", "true", "yes")
DB_SSL_CA = os.getenv(
    "DB_SSL_CA",
    str(BASE_DIR / "certs" / "tidb-ca.pem")
)

SECRET_KEY = os.getenv("SECRET_KEY", "campusplus-dev-secret-change-me")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "480"))

EMAIL_MODE = os.getenv("EMAIL_MODE", "console").lower()
SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", SMTP_USER)
OTP_EXPIRY_MINUTES = int(os.getenv("OTP_EXPIRY_MINUTES", "10"))
OTP_RESEND_SECONDS = 30
OTP_MAX_ATTEMPTS = 5

# ID card check:  ocr = read the PRN from the uploaded ID card (default)
#                 skip = no check (ONLY for testing when the OCR package is not installed)
ID_CHECK_MODE = os.getenv("ID_CHECK_MODE", "ocr").lower()
# Optional: accept only e-mails of this domain, e.g. mycollege.edu  (empty = any e-mail)
ALLOWED_EMAIL_DOMAIN = os.getenv("ALLOWED_EMAIL_DOMAIN", "").strip().lower().lstrip("@")


