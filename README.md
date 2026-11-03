# CampusPlus 2.0

Smart Campus Management System - complaints, announcements, campus directory, student verification with OTP.

| Part | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript (Poppins + Roboto) |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | MySQL |

```
CampusPlus2.0/
├── Frontend/     website (home, login, registration, OTP, student & admin portals)
├── Backend/      FastAPI server (API + serves the website)
│   ├── app/          main.py, models.py, routers/ ...
│   ├── scripts/      create_admin.py, import_students.py
│   └── .env.example  settings template
└── Database/
    ├── campusplus.sql         creates the database + tables + campus locations
    ├── student_records.sql    OFFICIAL STUDENT DATA  -> intentionally EMPTY (fill it)
    ├── students_template.csv  empty CSV for bulk import
    └── useful_queries.sql     handy MySQL queries
```

## 1. Install (one time)

1. Install **Python 3.10+** and **MySQL 8**.
2. Create the database - open MySQL Workbench (or a terminal) and run:
   ```
   mysql -u root -p < Database/campusplus.sql
   ```
3. Setup the backend:
   ```
   cd Backend
   python -m venv venv
   venv\Scripts\activate            (Mac/Linux:  source venv/bin/activate)
   pip install -r requirements.txt
   copy .env.example .env           (Mac/Linux:  cp .env.example .env)
   ```
   Open `.env` and write your MySQL password in `DB_PASSWORD` and a long random text in `SECRET_KEY`.
4. Create the admin account:
   ```
   python -m scripts.create_admin
   ```

## 2. Student registration (no student list needed)

Students register on their own - **no student data has to be in the database**.
The `students` table starts empty and fills up as students register.
(`Database/student_records.sql` and the CSV import are now optional and only needed if you want to pre-load names.)

## 3. Run

```
cd Backend
uvicorn app.main:app --reload
```
Open **http://127.0.0.1:8000** (the server also serves the website).
Or double-click `start_campusplus.bat` (Windows) / run `./start_campusplus.sh`.
API documentation: http://127.0.0.1:8000/docs

## How registration, ID-card check and OTP work

1. The student fills the registration form and uploads a **photo of the college ID card**.
2. The backend reads the text on the card (OCR) and checks that the **PRN printed on the card equals the PRN typed in the form**. Wrong or unreadable card -> registration is refused with a clear message. The photo is **not stored**.
3. If the PRN matches -> the verify page -> a 6-digit OTP is generated (stored only as a hash, valid 10 minutes, 5 attempts, resend after 30 s) and **sent to the student's email**.
4. Correct OTP -> account activated -> the student can log in.

The OCR reader (`rapidocr-onnxruntime`) installs with `pip install -r requirements.txt` - no extra program is needed.
Use **Python 3.10 - 3.12**. The first registration after starting the server takes a few seconds while the reader loads.
For testing without the reader set `ID_CHECK_MODE=skip` in `.env` (never in real use).
To accept only college emails set `ALLOWED_EMAIL_DOMAIN=yourcollege.edu` in `.env`.

**OTP e-mail:** by default (`EMAIL_MODE=console`) the OTP is printed in the terminal where the server runs - perfect for testing and demo.
For real e-mails set `EMAIL_MODE=smtp` and the `SMTP_*` values in `.env` (for Gmail use an *App Password*).

## Pages

Student: dashboard, complaints (submit with photo, my complaints), announcements, campus directory, profile.
Admin: dashboard, complaints (validate / reject / resolve with remark), announcements (add / edit / delete), campus directory (add / edit / delete), system status, profile.
Extra: forgot password (OTP by e-mail).

## Notes

* Open the website through `http://127.0.0.1:8000` (not by double-clicking the HTML files).
* Never upload `.env` to GitHub (it is in `.gitignore`).
* Passwords are stored as bcrypt hashes; OTPs are stored as hashes.

## Can't see the dashboard / other pages? (troubleshooting)

The student and admin pages are **protected** - they only open after you log in.
Opening `dashboard.html` directly sends you back to the login page. That is normal.

| Problem | Fix |
|---|---|
| Server does not start / red error in the terminal | Check `Backend/.env` (MySQL password) and that you ran `Database/campusplus.sql` |
| "Cannot reach the CampusPlus server" | The server is not running. Start it and open http://127.0.0.1:8000 |
| Admin login says invalid | Run `python -m scripts.create_admin` first (use the same email/password to log in) |
| Student login says invalid | The student must be in the `students` table and finish registration + OTP. For a quick test run `python -m scripts.create_demo_student` (demo.student@college.edu / Demo@123) |
| Page is blank after login | Press F12 -> Console tab and send the red message to your developer/mentor |
| Registration says "record not found" | Add the student to the `students` table first (Database/student_records.sql) |

Quick test order: create admin -> log in as **Admin** (dashboard, directory, system status) -> create demo student -> log in as **Student**.

## Updating the complaint form data

The labs, classrooms, water-cooler floors and complaint types used in the **Submit Complaint** form are listed at the top of
`Frontend/js/complaints.js` (`labLocations`, `classroomLocations`, `WATER_COOLER_FLOORS`, `ISSUE_TYPES`).
Edit them there. If you created the database earlier, run `Database/update_locations.sql` once so the Campus Directory shows the same list.
