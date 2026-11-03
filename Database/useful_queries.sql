-- =====================================================================
--  CampusPlus 2.0 - useful MySQL queries   (run after:  USE campusplus;)
-- =====================================================================
USE campusplus;

-- 1. Add ONE student to the official records
-- INSERT INTO students (prn, name, email, mobile, roll_number, department_id, year_of_study, division)
-- VALUES ('YOUR-PRN', 'Student Name', 'student@college.edu', '9XXXXXXXXX', 12,
--         (SELECT id FROM departments WHERE code = 'CSE-DS'), 'second', 'A');

-- 2. See all students and whether they have registered
SELECT s.prn, s.name, s.email, d.code AS department, s.roll_number, s.is_registered
FROM students s JOIN departments d ON d.id = s.department_id
ORDER BY d.code, s.roll_number;

-- 3. How many students registered / not registered
SELECT is_registered, COUNT(*) AS total FROM students GROUP BY is_registered;

-- 4. Let a student register again (forgot to finish OTP, wrong details...)
-- UPDATE students SET is_registered = FALSE, password_hash = NULL WHERE prn = 'YOUR-PRN';

-- 5. Remove a student record completely
-- DELETE FROM students WHERE prn = 'YOUR-PRN';

-- 6. Complaints with student names
SELECT c.complaint_code, s.name AS student, c.category, c.issue, c.location_name, c.status, c.created_at
FROM complaints c JOIN students s ON s.id = c.student_id
ORDER BY c.created_at DESC;

-- 7. Complaint counts by status
SELECT status, COUNT(*) AS total FROM complaints GROUP BY status;

-- 8. Locations with the most complaints
SELECT location_name, COUNT(*) AS total FROM complaints
GROUP BY location_name ORDER BY total DESC LIMIT 10;

-- 9. Clean up old OTPs (safe to run any time)
DELETE FROM otp_codes WHERE expires_at < NOW() - INTERVAL 1 DAY;

-- 10. Add a campus location
-- INSERT INTO locations (name, location_type, department, building, floor)
-- VALUES ('New Lab', 'LAB', 'CE', 'Main Building', 'First Floor');

-- NOTE: admin accounts are created with  python -m scripts.create_admin
--       (the password must be stored as a bcrypt hash, never as plain text).
