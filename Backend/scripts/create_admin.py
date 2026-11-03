"""Create (or update) an admin account.
Run from the Backend folder:   python -m scripts.create_admin
"""
import getpass
import sys

from app.database import SessionLocal
from app.models import Admin
from app.security import hash_password


def main():
    name = input("Admin name: ").strip()
    email = input("Admin email: ").strip().lower()
    password = getpass.getpass("Password (min 6 characters): ")
    if not name or "@" not in email or len(password) < 6:
        print("Please enter a name, a valid email and a password of at least 6 characters.")
        sys.exit(1)
    db = SessionLocal()
    try:
        admin = db.query(Admin).filter(Admin.email == email).first()
        if admin:
            admin.name, admin.password_hash = name, hash_password(password)
            print("Existing admin updated.")
        else:
            db.add(Admin(name=name, email=email, password_hash=hash_password(password)))
            print("Admin created.")
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    main()
