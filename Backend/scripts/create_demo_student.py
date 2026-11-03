"""OPTIONAL: creates one ready-to-use DEMO student so you can see the student pages immediately.
Run from the Backend folder:   python -m scripts.create_demo_student
Login:  demo.student@college.edu  /  Demo@123      (role: Student)
Remove it later with this MySQL query:
    DELETE FROM students WHERE prn = 'DEMO0001';
"""
from app.database import SessionLocal
from app.models import Department, Student
from app.security import hash_password, utcnow


def main():
    db = SessionLocal()
    try:
        if db.query(Student).filter(Student.prn == "DEMO0001").first():
            print("Demo student already exists.")
            return
        dept = db.query(Department).filter(Department.code == "CE").first()
        if not dept:
            print("Departments not found. Run Database/campusplus.sql first.")
            return
        db.add(Student(prn="DEMO0001", name="Demo Student", email="demo.student@college.edu",
                       mobile="9999999999", roll_number=1, department_id=dept.id,
                       year_of_study="second", division="A", password_hash=hash_password("Demo@123"),
                       is_registered=True, registered_at=utcnow()))
        db.commit()
        print("Demo student created.  Email: demo.student@college.edu   Password: Demo@123")
    finally:
        db.close()


if __name__ == "__main__":
    main()
