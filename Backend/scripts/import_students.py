"""Import official student records from a CSV file.
Run from the Backend folder:   python -m scripts.import_students ../Database/students_template.csv
CSV columns: prn,name,email,mobile,roll_number,department_code,year,division
"""
import csv
import sys

from app.database import SessionLocal
from app.models import Department, Student


def main():
    if len(sys.argv) < 2:
        print("Usage: python -m scripts.import_students <file.csv>")
        sys.exit(1)
    db = SessionLocal()
    added = skipped = 0
    try:
        departments = {d.code.lower(): d.id for d in db.query(Department).all()}
        with open(sys.argv[1], newline="", encoding="utf-8-sig") as f:
            for n, row in enumerate(csv.DictReader(f), start=2):
                prn = (row.get("prn") or "").strip()
                email = (row.get("email") or "").strip().lower()
                dept_id = departments.get((row.get("department_code") or "").strip().lower())
                try:
                    roll = int((row.get("roll_number") or "").strip())
                except ValueError:
                    roll = None
                if not (prn and email and (row.get("name") or "").strip()) or dept_id is None or roll is None:
                    print(f"Row {n}: skipped (missing/invalid prn, name, email, roll_number or department_code)")
                    skipped += 1
                    continue
                if db.query(Student).filter((Student.prn == prn) | (Student.email == email)).first():
                    print(f"Row {n}: skipped (PRN or email already exists)")
                    skipped += 1
                    continue
                db.add(Student(prn=prn, name=row["name"].strip(), email=email,
                               mobile=(row.get("mobile") or "").strip() or None, roll_number=roll,
                               department_id=dept_id, year_of_study=(row.get("year") or "").strip() or None,
                               division=(row.get("division") or "").strip() or None))
                added += 1
        db.commit()
    finally:
        db.close()
    print(f"Done. Added {added}, skipped {skipped}.")


if __name__ == "__main__":
    main()
