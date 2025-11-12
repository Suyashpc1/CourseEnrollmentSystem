-- Course Enrollment System Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS course_enrollment;
USE course_enrollment;

-- Table: instructors
CREATE TABLE IF NOT EXISTS instructors (
    instructor_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: students
CREATE TABLE IF NOT EXISTS students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    student_number VARCHAR(50) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: courses
CREATE TABLE IF NOT EXISTS courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(200) NOT NULL,
    description TEXT,
    instructor_id INT,
    capacity INT DEFAULT 30,
    enrolled_count INT DEFAULT 0,
    credits INT DEFAULT 3,
    semester VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (instructor_id) REFERENCES instructors(instructor_id) ON DELETE SET NULL
);

-- Table: enrollments
CREATE TABLE IF NOT EXISTS enrollments (
    enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('enrolled', 'dropped', 'completed') DEFAULT 'enrolled',
    grade DECIMAL(4,2) DEFAULT NULL,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (student_id, course_id)
);

-- Insert sample data
INSERT INTO instructors (name, email, department) VALUES
('Dr. John Smith', 'john.smith@university.edu', 'Computer Science'),
('Dr. Sarah Johnson', 'sarah.johnson@university.edu', 'Mathematics'),
('Dr. Michael Brown', 'michael.brown@university.edu', 'Physics'),
('Dr. Emily Davis', 'emily.davis@university.edu', 'Computer Science');

INSERT INTO students (name, email, student_number, phone) VALUES
('Alice Williams', 'alice.williams@student.edu', 'STU001', '555-0101'),
('Bob Martinez', 'bob.martinez@student.edu', 'STU002', '555-0102'),
('Carol Anderson', 'carol.anderson@student.edu', 'STU003', '555-0103'),
('David Taylor', 'david.taylor@student.edu', 'STU004', '555-0104');

INSERT INTO courses (course_code, course_name, description, instructor_id, capacity, credits, semester) VALUES
('CS101', 'Introduction to Programming', 'Basic programming concepts and algorithms', 1, 30, 3, 'Fall 2024'),
('CS201', 'Data Structures', 'Advanced data structures and algorithms', 1, 25, 4, 'Fall 2024'),
('MATH101', 'Calculus I', 'Differential and integral calculus', 2, 40, 4, 'Fall 2024'),
('PHYS101', 'Physics I', 'Mechanics and thermodynamics', 3, 35, 4, 'Fall 2024'),
('CS301', 'Web Development', 'Full-stack web development with modern technologies', 4, 30, 3, 'Fall 2024');

INSERT INTO enrollments (student_id, course_id, status) VALUES
(1, 1, 'enrolled'),
(1, 2, 'enrolled'),
(2, 1, 'enrolled'),
(2, 3, 'enrolled'),
(3, 1, 'enrolled'),
(3, 4, 'enrolled'),
(4, 2, 'enrolled'),
(4, 5, 'enrolled');

-- Update enrolled_count in courses table
UPDATE courses c
SET enrolled_count = (
    SELECT COUNT(*) 
    FROM enrollments e 
    WHERE e.course_id = c.course_id AND e.status = 'enrolled'
);


