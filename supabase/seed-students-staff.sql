-- Pathfinders Islamic Model Schools
-- Replace all student and staff records with the school's lists.
--
-- HOW TO RUN
-- 1. Open your Supabase project.
-- 2. Go to SQL Editor, open a new query.
-- 3. Paste this whole file and click Run.
--
-- WARNING: this deletes every current student, result, staff record,
-- class teacher, teaching assignment and quiz attempt link.
-- It does not delete login accounts in Authentication.

begin;

-- ------------------------------------------------------------ clear old data
delete from public.results;
delete from public.quiz_attempts;
delete from public.students;
delete from public.class_teachers;
delete from public.teaching_assignments;
delete from public.staff;

-- --------------------------------------------------------------- students
-- 6 students in each class, 5 in the last class (35 students).
insert into public.students (admission_no, full_name, class_id, gender, guardian_phone, status) values
  ('PIC/2026/001', 'Khalid Yunus', 'JSS 1', 'Male', '07067962169', 'Active'),
  ('PIC/2026/002', 'Amir Miftah', 'JSS 1', 'Male', '07064284414', 'Active'),
  ('PIC/2026/003', 'Nasir Abd al-Mu''min', 'JSS 1', 'Male', '08036000326', 'Active'),
  ('PIC/2026/004', 'Ahmad Jami''', 'JSS 1', 'Male', '08064990567', 'Active'),
  ('PIC/2026/005', 'Ibrahim Mustafa', 'JSS 1', 'Male', '08037525855', 'Active'),
  ('PIC/2026/006', 'Hajar Muhammad', 'JSS 1', 'Female', '07072423422', 'Active'),

  ('PIC/2026/007', 'Aminah Abd al-Aziz', 'JSS 2', 'Female', '08146376520', 'Active'),
  ('PIC/2026/008', 'Halimah Mustafa', 'JSS 2', 'Female', '08163770903', 'Active'),
  ('PIC/2026/009', 'Rahmah Siddiq', 'JSS 2', 'Female', '09037398350', 'Active'),
  ('PIC/2026/010', 'Abd al-Rahman Abd al-Qadir', 'JSS 2', 'Male', '08059562780', 'Active'),
  ('PIC/2026/011', 'Muhammad Sulayman', 'JSS 2', 'Male', '07060777570', 'Active'),
  ('PIC/2026/012', 'Rufaida Raji', 'JSS 2', 'Female', '07035383375', 'Active'),

  ('PIC/2026/013', 'Uthman Maradiyah', 'JSS 3', 'Male', '07063183593', 'Active'),
  ('PIC/2026/014', 'Nafisah Abd al-Wasi''', 'JSS 3', 'Female', '08058036692', 'Active'),
  ('PIC/2026/015', 'Arafah Abdullah', 'JSS 3', 'Female', '08006276315', 'Active'),
  ('PIC/2026/016', 'Abd al-Salam Radiyah', 'JSS 3', 'Male', '07063039542', 'Active'),
  ('PIC/2026/017', 'Khadijah Sa''d', 'JSS 3', 'Female', '07068166013', 'Active'),
  ('PIC/2026/018', 'Asma Yahya', 'JSS 3', 'Female', null, 'Active'),

  ('PIC/2026/019', 'Abd al-Salam Abd al-Qadir', 'SSS 1', 'Male', '07065522997', 'Active'),
  ('PIC/2026/020', 'Abd al-Salam Abd al-Rahman', 'SSS 1', 'Male', '08057562780', 'Active'),
  ('PIC/2026/021', 'Adam Idris', 'SSS 1', 'Male', '07062404508', 'Active'),
  ('PIC/2026/022', 'Abd al-Rahman Muhammad', 'SSS 1', 'Male', '09166047713', 'Active'),
  ('PIC/2026/023', 'Ibrahim Abd al-Hafiz', 'SSS 1', 'Male', '08031168494', 'Active'),
  ('PIC/2026/024', 'Sarurah Tamim', 'SSS 1', 'Female', '08030708161', 'Active'),

  ('PIC/2026/025', 'Ibrahim Hafizah', 'SSS 2', 'Male', '08031166494', 'Active'),
  ('PIC/2026/026', 'Muhammad Dembu', 'SSS 2', 'Male', '08144614142', 'Active'),
  ('PIC/2026/027', 'Awwal Aulaniya', 'SSS 2', 'Male', '07064284414', 'Active'),
  ('PIC/2026/028', 'Kanki Ibrahim', 'SSS 2', 'Male', '07066524584', 'Active'),
  ('PIC/2026/029', 'Ridwanullah Abd al-Wahhab', 'SSS 2', 'Male', '09011689818', 'Active'),
  ('PIC/2026/030', 'Sultan Abd al-Rahman', 'SSS 2', 'Male', '08130576510', 'Active'),

  ('PIC/2026/031', 'Hawwa Ibrahim', 'SSS 3', 'Female', null, 'Active'),
  ('PIC/2026/032', 'Mukhtar Ahmad', 'SSS 3', 'Male', '08102588251', 'Active'),
  ('PIC/2026/033', 'Hamidah Abdullah', 'SSS 3', 'Female', '08066676315', 'Active'),
  ('PIC/2026/034', 'Fawziyah Ahmad', 'SSS 3', 'Female', '07069088069', 'Active'),
  ('PIC/2026/035', 'Balqis Muhammad', 'SSS 3', 'Female', '07061085319', 'Active');

-- ------------------------------------------------------------------ staff
-- 6 class teachers and 26 subject teachers (32 staff).
insert into public.staff (full_name, roles, employment_type) values
  ('Shu''ayb Adeyinka', array['Class Teacher'], 'Full Staff'),
  ('Abdullah Sulayman', array['Class Teacher'], 'Full Staff'),
  ('Aminullah Abdullah', array['Class Teacher'], 'Full Staff'),
  ('Imran Abd al-Razzaq', array['Class Teacher'], 'Full Staff'),
  ('Abd al-Rahman Abd al-Fattah', array['Class Teacher'], 'Full Staff'),
  ('Abd al-Qadir Ahmad', array['Class Teacher'], 'Full Staff'),
  ('Abd al-Baqi Dembu', array['Subject Teacher'], 'Full Staff'),
  ('Awwal Siddiq', array['Subject Teacher'], 'Full Staff'),
  ('Muhammad Husayn Bamiya', array['Subject Teacher'], 'Full Staff'),
  ('Awwal Abu Bakr', array['Subject Teacher'], 'Full Staff'),
  ('Uthman Abd al-Wasi''', array['Subject Teacher'], 'Full Staff'),
  ('Muhammad Mustafa', array['Subject Teacher'], 'Full Staff'),
  ('Ali Shadhili', array['Subject Teacher'], 'Full Staff'),
  ('Qasim Abd al-Wasi''', array['Subject Teacher'], 'Full Staff'),
  ('Anas Abd al-Salam', array['Subject Teacher'], 'Full Staff'),
  ('Habibullah Muhammad al-Jami''', array['Subject Teacher'], 'Full Staff'),
  ('Rayyan Raji', array['Subject Teacher'], 'Full Staff'),
  ('Ali bin Ali', array['Subject Teacher'], 'Full Staff'),
  ('Balqis Kaniiki', array['Subject Teacher'], 'Full Staff'),
  ('Halimah Mustafa', array['Subject Teacher'], 'Full Staff'),
  ('Azimah Abd al-Salam', array['Subject Teacher'], 'Full Staff'),
  ('Fatihiyah Yunus', array['Subject Teacher'], 'Full Staff'),
  ('Azinah Alaya', array['Subject Teacher'], 'Full Staff'),
  ('Zaynab Siddiq', array['Subject Teacher'], 'Full Staff'),
  ('Zaynab Yahya', array['Subject Teacher'], 'Full Staff'),
  ('Zaynab Ismail', array['Subject Teacher'], 'Full Staff'),
  ('Azizah Abdullah', array['Subject Teacher'], 'Full Staff'),
  ('Aishah Adebayo', array['Subject Teacher'], 'Full Staff'),
  ('Aishah Luqman', array['Subject Teacher'], 'Full Staff'),
  ('Khadijah Luqman', array['Subject Teacher'], 'Full Staff'),
  ('Aminah Luqman', array['Subject Teacher'], 'Full Staff'),
  ('Hajirah Abd al-Aziz', array['Subject Teacher'], 'Full Staff');

-- --------------------------------------------------------- class teachers
-- One class teacher for each class.
with teacher_names (slug, name) as (
  values
    ('jss-1', 'Shu''ayb Adeyinka'),
    ('jss-2', 'Abdullah Sulayman'),
    ('jss-3', 'Aminullah Abdullah'),
    ('sss-1', 'Imran Abd al-Razzaq'),
    ('sss-2', 'Abd al-Rahman Abd al-Fattah'),
    ('sss-3', 'Abd al-Qadir Ahmad')
)
insert into public.class_teachers (class_slug, staff_id)
select teacher_names.slug, staff.id
from teacher_names
join public.staff on staff.full_name = teacher_names.name;

commit;
