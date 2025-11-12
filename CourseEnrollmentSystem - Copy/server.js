const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'spc1234#',
    database: 'course_enrollment',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// Test database connection
pool.getConnection()
    .then(connection => {
        console.log('Connected to MySQL database');
        connection.release();
    })
    .catch(err => {
        console.error('Database connection error:', err);
    });

// ========== STUDENTS API ==========

// Get all students
app.get('/api/students', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get student by ID
app.get('/api/students/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM students WHERE student_id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create student
app.post('/api/students', async (req, res) => {
    try {
        const { name, email, student_number, phone } = req.body;
        
        // Validation
        if (!name || !email || !student_number) {
            return res.status(400).json({ error: 'Name, email, and student number are required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        const [result] = await pool.query(
            'INSERT INTO students (name, email, student_number, phone) VALUES (?, ?, ?, ?)',
            [name.trim(), email.trim(), student_number.trim(), phone ? phone.trim() : null]
        );
        res.status(201).json({ student_id: result.insertId, message: 'Student created successfully' });
    } catch (error) {
        console.error('Error creating student:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Email or student number already exists' });
        } else {
            res.status(500).json({ error: error.message || 'Failed to create student' });
        }
    }
});

// Update student
app.put('/api/students/:id', async (req, res) => {
    try {
        const { name, email, student_number, phone } = req.body;
        
        // Validation
        if (!name || !email || !student_number) {
            return res.status(400).json({ error: 'Name, email, and student number are required' });
        }

        // Check if email or student_number is already taken by another student
        const [existing] = await pool.query(
            'SELECT student_id FROM students WHERE (email = ? OR student_number = ?) AND student_id != ?',
            [email, student_number, req.params.id]
        );
        
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email or student number already exists for another student' });
        }

        const [result] = await pool.query(
            'UPDATE students SET name = ?, email = ?, student_number = ?, phone = ? WHERE student_id = ?',
            [name, email, student_number, phone || null, req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        
        res.json({ message: 'Student updated successfully' });
    } catch (error) {
        console.error('Error updating student:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Email or student number already exists' });
        } else {
            res.status(500).json({ error: error.message || 'Failed to update student' });
        }
    }
});

// Delete student
app.delete('/api/students/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM students WHERE student_id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== INSTRUCTORS API ==========

// Get all instructors
app.get('/api/instructors', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM instructors ORDER BY name');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create instructor
app.post('/api/instructors', async (req, res) => {
    try {
        const { name, email, department } = req.body;
        
        // Validation
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        const [result] = await pool.query(
            'INSERT INTO instructors (name, email, department) VALUES (?, ?, ?)',
            [name.trim(), email.trim(), department ? department.trim() : null]
        );
        res.status(201).json({ instructor_id: result.insertId, message: 'Instructor created successfully' });
    } catch (error) {
        console.error('Error creating instructor:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Email already exists' });
        } else {
            res.status(500).json({ error: error.message || 'Failed to create instructor' });
        }
    }
});

// Update instructor
app.put('/api/instructors/:id', async (req, res) => {
    try {
        const { name, email, department } = req.body;
        
        // Validation
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Check if email is already taken by another instructor
        const [existing] = await pool.query(
            'SELECT instructor_id FROM instructors WHERE email = ? AND instructor_id != ?',
            [email, req.params.id]
        );
        
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already exists for another instructor' });
        }

        const [result] = await pool.query(
            'UPDATE instructors SET name = ?, email = ?, department = ? WHERE instructor_id = ?',
            [name.trim(), email.trim(), department ? department.trim() : null, req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Instructor not found' });
        }
        
        res.json({ message: 'Instructor updated successfully' });
    } catch (error) {
        console.error('Error updating instructor:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Email already exists' });
        } else {
            res.status(500).json({ error: error.message || 'Failed to update instructor' });
        }
    }
});

// ========== COURSES API ==========

// Get all courses with instructor info
app.get('/api/courses', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT c.*, i.name as instructor_name, i.email as instructor_email, i.department
            FROM courses c
            LEFT JOIN instructors i ON c.instructor_id = i.instructor_id
            ORDER BY c.course_code
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get course by ID
app.get('/api/courses/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT c.*, i.name as instructor_name, i.email as instructor_email, i.department
            FROM courses c
            LEFT JOIN instructors i ON c.instructor_id = i.instructor_id
            WHERE c.course_id = ?
        `, [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create course
app.post('/api/courses', async (req, res) => {
    try {
        const { course_code, course_name, description, instructor_id, capacity, credits, semester } = req.body;
        
        // Validation
        if (!course_code || !course_name) {
            return res.status(400).json({ error: 'Course code and course name are required' });
        }

        if (capacity && (isNaN(capacity) || capacity < 1)) {
            return res.status(400).json({ error: 'Capacity must be a positive number' });
        }

        if (credits && (isNaN(credits) || credits < 1)) {
            return res.status(400).json({ error: 'Credits must be a positive number' });
        }

        const [result] = await pool.query(
            'INSERT INTO courses (course_code, course_name, description, instructor_id, capacity, credits, semester) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [course_code.trim(), course_name.trim(), description ? description.trim() : null, instructor_id || null, capacity || 30, credits || 3, semester ? semester.trim() : null]
        );
        res.status(201).json({ course_id: result.insertId, message: 'Course created successfully' });
    } catch (error) {
        console.error('Error creating course:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Course code already exists' });
        } else {
            res.status(500).json({ error: error.message || 'Failed to create course' });
        }
    }
});

// Update course
app.put('/api/courses/:id', async (req, res) => {
    try {
        const { course_code, course_name, description, instructor_id, capacity, credits, semester } = req.body;
        
        // Validation
        if (!course_code || !course_name) {
            return res.status(400).json({ error: 'Course code and course name are required' });
        }

        // Check if course_code is already taken by another course
        const [existing] = await pool.query(
            'SELECT course_id FROM courses WHERE course_code = ? AND course_id != ?',
            [course_code, req.params.id]
        );
        
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Course code already exists for another course' });
        }

        if (capacity && (isNaN(capacity) || capacity < 1)) {
            return res.status(400).json({ error: 'Capacity must be a positive number' });
        }

        if (credits && (isNaN(credits) || credits < 1)) {
            return res.status(400).json({ error: 'Credits must be a positive number' });
        }

        // Check if new capacity is less than current enrollments
        const [currentCourse] = await pool.query(
            'SELECT enrolled_count FROM courses WHERE course_id = ?',
            [req.params.id]
        );
        
        if (currentCourse.length > 0 && capacity && capacity < currentCourse[0].enrolled_count) {
            return res.status(400).json({ error: `Cannot set capacity to ${capacity}. There are ${currentCourse[0].enrolled_count} students enrolled.` });
        }

        const [result] = await pool.query(
            'UPDATE courses SET course_code = ?, course_name = ?, description = ?, instructor_id = ?, capacity = ?, credits = ?, semester = ? WHERE course_id = ?',
            [course_code.trim(), course_name.trim(), description ? description.trim() : null, instructor_id || null, capacity || 30, credits || 3, semester ? semester.trim() : null, req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }
        
        res.json({ message: 'Course updated successfully' });
    } catch (error) {
        console.error('Error updating course:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Course code already exists' });
        } else {
            res.status(500).json({ error: error.message || 'Failed to update course' });
        }
    }
});

// Delete course
app.delete('/api/courses/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM courses WHERE course_id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }
        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== ENROLLMENTS API ==========

// Get all enrollments with student and course info
app.get('/api/enrollments', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT e.*, 
                   s.name as student_name, s.email as student_email, s.student_number,
                   c.course_code, c.course_name, c.credits,
                   i.name as instructor_name
            FROM enrollments e
            JOIN students s ON e.student_id = s.student_id
            JOIN courses c ON e.course_id = c.course_id
            LEFT JOIN instructors i ON c.instructor_id = i.instructor_id
            ORDER BY e.enrolled_at DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get enrollments by student ID
app.get('/api/enrollments/student/:studentId', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT e.*, 
                   c.course_code, c.course_name, c.description, c.credits, c.semester,
                   i.name as instructor_name, i.email as instructor_email
            FROM enrollments e
            JOIN courses c ON e.course_id = c.course_id
            LEFT JOIN instructors i ON c.instructor_id = i.instructor_id
            WHERE e.student_id = ? AND e.status = 'enrolled'
            ORDER BY c.course_code
        `, [req.params.studentId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get enrollments by course ID
app.get('/api/enrollments/course/:courseId', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT e.*, 
                   s.name as student_name, s.email as student_email, s.student_number
            FROM enrollments e
            JOIN students s ON e.student_id = s.student_id
            WHERE e.course_id = ? AND e.status = 'enrolled'
            ORDER BY s.name
        `, [req.params.courseId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Enroll student in course
app.post('/api/enrollments', async (req, res) => {
    try {
        const { student_id, course_id } = req.body;

        // Check if course exists and has capacity
        const [courseRows] = await pool.query('SELECT capacity, enrolled_count FROM courses WHERE course_id = ?', [course_id]);
        if (courseRows.length === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }

        const course = courseRows[0];
        if (course.enrolled_count >= course.capacity) {
            return res.status(400).json({ error: 'Course is full' });
        }

        // Check if already enrolled
        const [existing] = await pool.query(
            'SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?',
            [student_id, course_id]
        );
        if (existing.length > 0) {
            if (existing[0].status === 'enrolled') {
                return res.status(400).json({ error: 'Student is already enrolled in this course' });
            } else {
                // Re-enroll if previously dropped
                await pool.query(
                    'UPDATE enrollments SET status = "enrolled", enrolled_at = CURRENT_TIMESTAMP WHERE enrollment_id = ?',
                    [existing[0].enrollment_id]
                );
                await pool.query(
                    'UPDATE courses SET enrolled_count = enrolled_count + 1 WHERE course_id = ?',
                    [course_id]
                );
                return res.json({ message: 'Student re-enrolled successfully' });
            }
        }

        // Create enrollment
        const [result] = await pool.query(
            'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)',
            [student_id, course_id]
        );

        // Update course enrolled count
        await pool.query(
            'UPDATE courses SET enrolled_count = enrolled_count + 1 WHERE course_id = ?',
            [course_id]
        );

        res.status(201).json({ enrollment_id: result.insertId, message: 'Student enrolled successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Student is already enrolled in this course' });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

// Drop enrollment
app.delete('/api/enrollments/:id', async (req, res) => {
    try {
        // Get enrollment info
        const [enrollment] = await pool.query('SELECT * FROM enrollments WHERE enrollment_id = ?', [req.params.id]);
        if (enrollment.length === 0) {
            return res.status(404).json({ error: 'Enrollment not found' });
        }

        // Update status to dropped instead of deleting
        await pool.query(
            'UPDATE enrollments SET status = "dropped" WHERE enrollment_id = ?',
            [req.params.id]
        );

        // Update course enrolled count
        await pool.query(
            'UPDATE courses SET enrolled_count = enrolled_count - 1 WHERE course_id = ?',
            [enrollment[0].course_id]
        );

        res.json({ message: 'Enrollment dropped successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update enrollment grade
app.put('/api/enrollments/:id/grade', async (req, res) => {
    try {
        const { grade } = req.body;
        const [result] = await pool.query(
            'UPDATE enrollments SET grade = ? WHERE enrollment_id = ?',
            [grade, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Enrollment not found' });
        }
        res.json({ message: 'Grade updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== SEARCH API ==========

// Search students
app.get('/api/search/students', async (req, res) => {
    try {
        const query = req.query.q || '';
        const [rows] = await pool.query(
            'SELECT * FROM students WHERE name LIKE ? OR email LIKE ? OR student_number LIKE ? ORDER BY name',
            [`%${query}%`, `%${query}%`, `%${query}%`]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Search courses
app.get('/api/search/courses', async (req, res) => {
    try {
        const query = req.query.q || '';
        const [rows] = await pool.query(`
            SELECT c.*, i.name as instructor_name
            FROM courses c
            LEFT JOIN instructors i ON c.instructor_id = i.instructor_id
            WHERE c.course_code LIKE ? OR c.course_name LIKE ? OR c.description LIKE ?
            ORDER BY c.course_code
        `, [`%${query}%`, `%${query}%`, `%${query}%`]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== STATISTICS API ==========

// Get dashboard statistics
app.get('/api/statistics', async (req, res) => {
    try {
        const [stats] = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM students) as total_students,
                (SELECT COUNT(*) FROM courses) as total_courses,
                (SELECT COUNT(*) FROM instructors) as total_instructors,
                (SELECT COUNT(*) FROM enrollments WHERE status = 'enrolled') as total_enrollments,
                (SELECT COUNT(DISTINCT student_id) FROM enrollments WHERE status = 'enrolled') as enrolled_students
        `);
        res.json(stats[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});


