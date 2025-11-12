// API Base URL
const API_BASE = '/api';

// Global state
let students = [];
let courses = [];
let instructors = [];
let enrollments = [];
let currentEditingId = null;
let currentEditingType = null; // 'student', 'course', 'instructor'

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    loadAllData();
    setupEventListeners();
});

// Tab switching
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Update buttons
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === targetTab) {
                    content.classList.add('active');
                }
            });
        });
    });
}

// Setup event listeners
function setupEventListeners() {
    // Student form
    document.getElementById('studentForm').addEventListener('submit', handleStudentSubmit);
    
    // Course form
    document.getElementById('courseForm').addEventListener('submit', handleCourseSubmit);
    
    // Instructor form
    document.getElementById('instructorForm').addEventListener('submit', handleInstructorSubmit);
    
    // Enroll form
    document.getElementById('enrollForm').addEventListener('submit', handleEnrollSubmit);
    
    // Search
    document.getElementById('searchStudents').addEventListener('input', (e) => {
        filterStudents(e.target.value);
    });
    
    document.getElementById('searchCourses').addEventListener('input', (e) => {
        filterCourses(e.target.value);
    });
    
    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// Load all data
async function loadAllData() {
    await Promise.all([
        loadStudents(),
        loadCourses(),
        loadInstructors(),
        loadEnrollments(),
        loadStatistics()
    ]);
    updateDashboard();
}

// ========== STUDENTS ==========

async function loadStudents() {
    try {
        const response = await fetch(`${API_BASE}/students`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        students = await response.json() || [];
        renderStudents();
        updateEnrollStudentDropdown();
    } catch (error) {
        console.error('Error loading students:', error);
        showError('Failed to load students. Please refresh the page.');
        students = [];
        renderStudents();
    }
}

function renderStudents() {
    try {
        const tbody = document.getElementById('studentsTableBody');
        if (!tbody) return;
        
        if (!students || students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No students found</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.student_id || 'N/A'}</td>
                <td>${student.name || 'N/A'}</td>
                <td>${student.email || 'N/A'}</td>
                <td>${student.student_number || 'N/A'}</td>
                <td>${student.phone || 'N/A'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="viewStudentEnrollments(${student.student_id})">View Courses</button>
                        <button class="btn btn-sm btn-secondary" onclick="editStudent(${student.student_id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteStudent(${student.student_id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error rendering students:', error);
        const tbody = document.getElementById('studentsTableBody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Error loading students</td></tr>';
        }
    }
}

function filterStudents(query) {
    try {
        if (!students || students.length === 0) {
            return;
        }

        const searchTerm = (query || '').toLowerCase();
        const filtered = students.filter(student => {
            const name = (student.name || '').toLowerCase();
            const email = (student.email || '').toLowerCase();
            const studentNumber = (student.student_number || '').toLowerCase();
            return name.includes(searchTerm) || email.includes(searchTerm) || studentNumber.includes(searchTerm);
        });
        
        const tbody = document.getElementById('studentsTableBody');
        if (!tbody) return;

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No students found</td></tr>';
            return;
        }

        tbody.innerHTML = filtered.map(student => `
            <tr>
                <td>${student.student_id || 'N/A'}</td>
                <td>${student.name || 'N/A'}</td>
                <td>${student.email || 'N/A'}</td>
                <td>${student.student_number || 'N/A'}</td>
                <td>${student.phone || 'N/A'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="viewStudentEnrollments(${student.student_id})">View Courses</button>
                        <button class="btn btn-sm btn-secondary" onclick="editStudent(${student.student_id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteStudent(${student.student_id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error filtering students:', error);
    }
}

async function handleStudentSubmit(e) {
    e.preventDefault();
    
    try {
        const name = document.getElementById('studentName').value.trim();
        const email = document.getElementById('studentEmail').value.trim();
        const student_number = document.getElementById('studentNumber').value.trim();
        const phone = document.getElementById('studentPhone').value.trim();
        
        // Validation
        if (!name || !email || !student_number) {
            showError('Name, email, and student number are required');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError('Please enter a valid email address');
            return;
        }

        const studentData = {
            name,
            email,
            student_number,
            phone: phone || null
        };

        const url = currentEditingId 
            ? `${API_BASE}/students/${currentEditingId}`
            : `${API_BASE}/students`;
        const method = currentEditingId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(studentData)
        });

        const data = await response.json();

        if (response.ok) {
            closeModal('studentModal');
            resetStudentForm();
            await loadStudents();
            showSuccess(currentEditingId ? 'Student updated successfully' : 'Student created successfully');
        } else {
            showError(data.error || 'Failed to save student');
        }
    } catch (error) {
        console.error('Error saving student:', error);
        showError('Failed to save student. Please try again.');
    }
}

function editStudent(id) {
    try {
        const student = students.find(s => s.student_id === id);
        if (!student) {
            showError('Student not found');
            return;
        }

        currentEditingId = id;
        currentEditingType = 'student';
        document.getElementById('studentModalTitle').textContent = 'Edit Student';
        document.getElementById('studentId').value = student.student_id;
        document.getElementById('studentName').value = student.name || '';
        document.getElementById('studentEmail').value = student.email || '';
        document.getElementById('studentNumber').value = student.student_number || '';
        document.getElementById('studentPhone').value = student.phone || '';
        showModal('studentModal');
    } catch (error) {
        console.error('Error editing student:', error);
        showError('Failed to load student data');
    }
}

function resetStudentForm() {
    currentEditingId = null;
    currentEditingType = null;
    document.getElementById('studentModalTitle').textContent = 'Add Student';
    const form = document.getElementById('studentForm');
    if (form) form.reset();
}

async function deleteStudent(id) {
    if (!id) {
        showError('Invalid student ID');
        return;
    }

    if (!confirm('Are you sure you want to delete this student? This will also remove all their enrollments.')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/students/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (response.ok) {
            await Promise.all([
                loadStudents(),
                loadEnrollments(),
                loadStatistics()
            ]);
            updateDashboard();
            showSuccess('Student deleted successfully');
        } else {
            showError(data.error || 'Failed to delete student');
        }
    } catch (error) {
        console.error('Error deleting student:', error);
        showError('Failed to delete student. Please try again.');
    }
}

async function viewStudentEnrollments(studentId) {
    try {
        const response = await fetch(`${API_BASE}/enrollments/student/${studentId}`);
        const studentEnrollments = await response.json();
        const student = students.find(s => s.student_id === studentId);

        let content = `<h3>${student.name}'s Enrollments</h3>`;
        if (studentEnrollments.length === 0) {
            content += '<p>No enrollments found.</p>';
        } else {
            content += '<table><thead><tr><th>Course</th><th>Instructor</th><th>Credits</th><th>Semester</th><th>Actions</th></tr></thead><tbody>';
            content += studentEnrollments.map(enrollment => `
                <tr>
                    <td>${enrollment.course_code} - ${enrollment.course_name}</td>
                    <td>${enrollment.instructor_name || 'N/A'}</td>
                    <td>${enrollment.credits}</td>
                    <td>${enrollment.semester || 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="dropEnrollment(${enrollment.enrollment_id})">Drop</button>
                    </td>
                </tr>
            `).join('');
            content += '</tbody></table>';
        }

        document.getElementById('courseDetailsContent').innerHTML = content;
        showModal('courseDetailsModal');
    } catch (error) {
        showError('Failed to load student enrollments');
    }
}

// ========== COURSES ==========

async function loadCourses() {
    try {
        const response = await fetch(`${API_BASE}/courses`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        courses = await response.json() || [];
        renderCourses();
        updateEnrollCourseDropdown();
        updateCourseInstructorDropdown();
    } catch (error) {
        console.error('Error loading courses:', error);
        showError('Failed to load courses. Please refresh the page.');
        courses = [];
        renderCourses();
    }
}

function renderCourses() {
    try {
        const grid = document.getElementById('coursesGrid');
        if (!grid) return;
        
        if (!courses || courses.length === 0) {
            grid.innerHTML = '<div class="empty-state"><h3>No courses found</h3></div>';
            return;
        }

        grid.innerHTML = courses.map(course => {
            try {
                const enrolledCount = course.enrolled_count || 0;
                const capacity = course.capacity || 30;
                const capacityPercent = capacity > 0 ? (enrolledCount / capacity) * 100 : 0;
                const isFull = enrolledCount >= capacity;
                
                return `
                    <div class="course-card">
                        <div class="course-code">${course.course_code || 'N/A'}</div>
                        <h3>${course.course_name || 'N/A'}</h3>
                        <div class="course-info">
                            <p><strong>Instructor:</strong> ${course.instructor_name || 'N/A'}</p>
                            <p><strong>Credits:</strong> ${course.credits || 'N/A'}</p>
                            <p><strong>Semester:</strong> ${course.semester || 'N/A'}</p>
                            ${course.description ? `<p>${course.description}</p>` : ''}
                        </div>
                        <div class="capacity-bar">
                            <div class="capacity-fill ${isFull ? 'full' : ''}" style="width: ${Math.min(capacityPercent, 100)}%">
                                ${enrolledCount}/${capacity}
                            </div>
                        </div>
                        <div class="actions">
                            <button class="btn btn-sm btn-primary" onclick="viewCourseEnrollments(${course.course_id})">View Students</button>
                            <button class="btn btn-sm btn-secondary" onclick="editCourse(${course.course_id})">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteCourse(${course.course_id})">Delete</button>
                        </div>
                    </div>
                `;
            } catch (error) {
                console.error('Error rendering course card:', error);
                return '';
            }
        }).join('');
    } catch (error) {
        console.error('Error rendering courses:', error);
        const grid = document.getElementById('coursesGrid');
        if (grid) {
            grid.innerHTML = '<div class="empty-state"><h3>Error loading courses</h3></div>';
        }
    }
}

function filterCourses(query) {
    try {
        if (!courses || courses.length === 0) {
            return;
        }

        const searchTerm = (query || '').toLowerCase();
        const filtered = courses.filter(course => {
            const courseCode = (course.course_code || '').toLowerCase();
            const courseName = (course.course_name || '').toLowerCase();
            const description = (course.description || '').toLowerCase();
            return courseCode.includes(searchTerm) || courseName.includes(searchTerm) || description.includes(searchTerm);
        });
        
        const grid = document.getElementById('coursesGrid');
        if (!grid) return;

        if (filtered.length === 0) {
            grid.innerHTML = '<div class="empty-state"><h3>No courses found</h3></div>';
            return;
        }

        grid.innerHTML = filtered.map(course => {
            try {
                const enrolledCount = course.enrolled_count || 0;
                const capacity = course.capacity || 30;
                const capacityPercent = capacity > 0 ? (enrolledCount / capacity) * 100 : 0;
                const isFull = enrolledCount >= capacity;
                
                return `
                    <div class="course-card">
                        <div class="course-code">${course.course_code || 'N/A'}</div>
                        <h3>${course.course_name || 'N/A'}</h3>
                        <div class="course-info">
                            <p><strong>Instructor:</strong> ${course.instructor_name || 'N/A'}</p>
                            <p><strong>Credits:</strong> ${course.credits || 'N/A'}</p>
                            <p><strong>Semester:</strong> ${course.semester || 'N/A'}</p>
                            ${course.description ? `<p>${course.description}</p>` : ''}
                        </div>
                        <div class="capacity-bar">
                            <div class="capacity-fill ${isFull ? 'full' : ''}" style="width: ${Math.min(capacityPercent, 100)}%">
                                ${enrolledCount}/${capacity}
                            </div>
                        </div>
                        <div class="actions">
                            <button class="btn btn-sm btn-primary" onclick="viewCourseEnrollments(${course.course_id})">View Students</button>
                            <button class="btn btn-sm btn-secondary" onclick="editCourse(${course.course_id})">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteCourse(${course.course_id})">Delete</button>
                        </div>
                    </div>
                `;
            } catch (error) {
                console.error('Error rendering filtered course:', error);
                return '';
            }
        }).join('');
    } catch (error) {
        console.error('Error filtering courses:', error);
    }
}

async function handleCourseSubmit(e) {
    e.preventDefault();
    
    try {
        const course_code = document.getElementById('courseCode').value.trim();
        const course_name = document.getElementById('courseName').value.trim();
        const description = document.getElementById('courseDescription').value.trim();
        const instructor_id = document.getElementById('courseInstructor').value ? parseInt(document.getElementById('courseInstructor').value) : null;
        const capacity = parseInt(document.getElementById('courseCapacity').value) || 30;
        const credits = parseInt(document.getElementById('courseCredits').value) || 3;
        const semester = document.getElementById('courseSemester').value.trim();
        
        // Validation
        if (!course_code || !course_name) {
            showError('Course code and course name are required');
            return;
        }

        if (isNaN(capacity) || capacity < 1) {
            showError('Capacity must be a positive number');
            return;
        }

        if (isNaN(credits) || credits < 1) {
            showError('Credits must be a positive number');
            return;
        }

        const courseData = {
            course_code,
            course_name,
            description: description || null,
            instructor_id,
            capacity,
            credits,
            semester: semester || null
        };

        const url = currentEditingId 
            ? `${API_BASE}/courses/${currentEditingId}`
            : `${API_BASE}/courses`;
        const method = currentEditingId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(courseData)
        });

        const data = await response.json();

        if (response.ok) {
            closeModal('courseModal');
            resetCourseForm();
            await loadCourses();
            showSuccess(currentEditingId ? 'Course updated successfully' : 'Course created successfully');
        } else {
            showError(data.error || 'Failed to save course');
        }
    } catch (error) {
        console.error('Error saving course:', error);
        showError('Failed to save course. Please try again.');
    }
}

function editCourse(id) {
    try {
        const course = courses.find(c => c.course_id === id);
        if (!course) {
            showError('Course not found');
            return;
        }

        currentEditingId = id;
        currentEditingType = 'course';
        document.getElementById('courseModalTitle').textContent = 'Edit Course';
        document.getElementById('courseId').value = course.course_id;
        document.getElementById('courseCode').value = course.course_code || '';
        document.getElementById('courseName').value = course.course_name || '';
        document.getElementById('courseDescription').value = course.description || '';
        document.getElementById('courseInstructor').value = course.instructor_id || '';
        document.getElementById('courseCapacity').value = course.capacity || 30;
        document.getElementById('courseCredits').value = course.credits || 3;
        document.getElementById('courseSemester').value = course.semester || '';
        showModal('courseModal');
    } catch (error) {
        console.error('Error editing course:', error);
        showError('Failed to load course data');
    }
}

function resetCourseForm() {
    currentEditingId = null;
    currentEditingType = null;
    document.getElementById('courseModalTitle').textContent = 'Add Course';
    const form = document.getElementById('courseForm');
    if (form) {
        form.reset();
        document.getElementById('courseCapacity').value = 30;
        document.getElementById('courseCredits').value = 3;
    }
}

async function deleteCourse(id) {
    if (!id) {
        showError('Invalid course ID');
        return;
    }

    if (!confirm('Are you sure you want to delete this course? This will also remove all enrollments.')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/courses/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (response.ok) {
            await Promise.all([
                loadCourses(),
                loadEnrollments(),
                loadStatistics()
            ]);
            updateDashboard();
            showSuccess('Course deleted successfully');
        } else {
            showError(data.error || 'Failed to delete course');
        }
    } catch (error) {
        console.error('Error deleting course:', error);
        showError('Failed to delete course. Please try again.');
    }
}

async function viewCourseEnrollments(courseId) {
    try {
        const response = await fetch(`${API_BASE}/enrollments/course/${courseId}`);
        const courseEnrollments = await response.json();
        const course = courses.find(c => c.course_id === courseId);

        let content = `<h3>${course.course_code} - ${course.course_name}</h3>`;
        content += `<p><strong>Instructor:</strong> ${course.instructor_name || 'N/A'}</p>`;
        content += `<p><strong>Enrolled Students:</strong> ${courseEnrollments.length}/${course.capacity}</p>`;
        
        if (courseEnrollments.length === 0) {
            content += '<p>No students enrolled yet.</p>';
        } else {
            content += '<table><thead><tr><th>Student Name</th><th>Student Number</th><th>Email</th><th>Actions</th></tr></thead><tbody>';
            content += courseEnrollments.map(enrollment => `
                <tr>
                    <td>${enrollment.student_name}</td>
                    <td>${enrollment.student_number}</td>
                    <td>${enrollment.student_email}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="dropEnrollment(${enrollment.enrollment_id})">Drop</button>
                    </td>
                </tr>
            `).join('');
            content += '</tbody></table>';
        }

        document.getElementById('courseDetailsContent').innerHTML = content;
        showModal('courseDetailsModal');
    } catch (error) {
        showError('Failed to load course enrollments');
    }
}

// ========== INSTRUCTORS ==========

async function loadInstructors() {
    try {
        const response = await fetch(`${API_BASE}/instructors`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        instructors = await response.json() || [];
        renderInstructors();
        updateCourseInstructorDropdown();
    } catch (error) {
        console.error('Error loading instructors:', error);
        showError('Failed to load instructors. Please refresh the page.');
        instructors = [];
        renderInstructors();
    }
}

function renderInstructors() {
    const grid = document.getElementById('instructorsGrid');
    if (!grid) return;
    
    if (instructors.length === 0) {
        grid.innerHTML = '<div class="empty-state"><h3>No instructors found</h3></div>';
        return;
    }

    grid.innerHTML = instructors.map(instructor => `
        <div class="instructor-card">
            <h3>${instructor.name || 'N/A'}</h3>
            <div class="course-info">
                <p><strong>Email:</strong> ${instructor.email || 'N/A'}</p>
                <p><strong>Department:</strong> ${instructor.department || 'N/A'}</p>
            </div>
            <div class="actions" style="margin-top: 15px;">
                <button class="btn btn-sm btn-secondary" onclick="editInstructor(${instructor.instructor_id})">Edit</button>
            </div>
        </div>
    `).join('');
}

async function handleInstructorSubmit(e) {
    e.preventDefault();
    
    try {
        const name = document.getElementById('instructorName').value.trim();
        const email = document.getElementById('instructorEmail').value.trim();
        const department = document.getElementById('instructorDepartment').value.trim();
        
        // Validation
        if (!name || !email) {
            showError('Name and email are required');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError('Please enter a valid email address');
            return;
        }

        const instructorData = {
            name,
            email,
            department: department || null
        };

        const url = currentEditingId 
            ? `${API_BASE}/instructors/${currentEditingId}`
            : `${API_BASE}/instructors`;
        const method = currentEditingId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(instructorData)
        });

        const data = await response.json();

        if (response.ok) {
            closeModal('instructorModal');
            resetInstructorForm();
            loadInstructors();
            showSuccess(currentEditingId ? 'Instructor updated successfully' : 'Instructor created successfully');
        } else {
            showError(data.error || 'Failed to save instructor');
        }
    } catch (error) {
        console.error('Error saving instructor:', error);
        showError('Failed to save instructor. Please try again.');
    }
}

function editInstructor(id) {
    try {
        const instructor = instructors.find(i => i.instructor_id === id);
        if (!instructor) {
            showError('Instructor not found');
            return;
        }

        currentEditingId = id;
        document.getElementById('instructorModalTitle').textContent = 'Edit Instructor';
        document.getElementById('instructorId').value = instructor.instructor_id;
        document.getElementById('instructorName').value = instructor.name || '';
        document.getElementById('instructorEmail').value = instructor.email || '';
        document.getElementById('instructorDepartment').value = instructor.department || '';
        showModal('instructorModal');
    } catch (error) {
        console.error('Error editing instructor:', error);
        showError('Failed to load instructor data');
    }
}

function resetInstructorForm() {
    currentEditingId = null;
    document.getElementById('instructorModalTitle').textContent = 'Add Instructor';
    const form = document.getElementById('instructorForm');
    if (form) form.reset();
}

function updateCourseInstructorDropdown() {
    try {
        const select = document.getElementById('courseInstructor');
        if (!select) return;
        if (!instructors || instructors.length === 0) {
            select.innerHTML = '<option value="">No instructors available</option>';
            return;
        }
        select.innerHTML = '<option value="">Select Instructor</option>' +
            instructors.map(inst => 
                `<option value="${inst.instructor_id || ''}">${inst.name || 'N/A'} (${inst.department || 'N/A'})</option>`
            ).join('');
    } catch (error) {
        console.error('Error updating instructor dropdown:', error);
    }
}

// ========== ENROLLMENTS ==========

async function loadEnrollments() {
    try {
        const response = await fetch(`${API_BASE}/enrollments`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        enrollments = await response.json() || [];
        renderEnrollments();
    } catch (error) {
        console.error('Error loading enrollments:', error);
        showError('Failed to load enrollments. Please refresh the page.');
        enrollments = [];
        renderEnrollments();
    }
}

function renderEnrollments() {
    try {
        const tbody = document.getElementById('enrollmentsTableBody');
        if (!tbody) return;
        
        if (!enrollments || enrollments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No enrollments found</td></tr>';
            return;
        }

        tbody.innerHTML = enrollments.map(enrollment => {
            try {
                const enrolledDate = enrollment.enrolled_at ? new Date(enrollment.enrolled_at).toLocaleDateString() : 'N/A';
                return `
                    <tr>
                        <td>${enrollment.student_name || 'N/A'} (${enrollment.student_number || 'N/A'})</td>
                        <td>${enrollment.course_code || 'N/A'} - ${enrollment.course_name || 'N/A'}</td>
                        <td>${enrollment.instructor_name || 'N/A'}</td>
                        <td><span class="status-badge status-${enrollment.status || 'enrolled'}">${enrollment.status || 'enrolled'}</span></td>
                        <td>${enrolledDate}</td>
                        <td>${enrollment.grade || 'N/A'}</td>
                        <td>
                            ${enrollment.status === 'enrolled' ? 
                                `<button class="btn btn-sm btn-danger" onclick="dropEnrollment(${enrollment.enrollment_id})">Drop</button>` :
                                '<span>N/A</span>'
                            }
                        </td>
                    </tr>
                `;
            } catch (error) {
                console.error('Error rendering enrollment row:', error);
                return '';
            }
        }).join('');
    } catch (error) {
        console.error('Error rendering enrollments:', error);
        const tbody = document.getElementById('enrollmentsTableBody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Error loading enrollments</td></tr>';
        }
    }
}

function updateEnrollStudentDropdown() {
    try {
        const select = document.getElementById('enrollStudent');
        if (!select) return;
        if (!students || students.length === 0) {
            select.innerHTML = '<option value="">No students available</option>';
            return;
        }
        select.innerHTML = '<option value="">Select Student</option>' +
            students.map(student => 
                `<option value="${student.student_id || ''}">${student.name || 'N/A'} (${student.student_number || 'N/A'})</option>`
            ).join('');
    } catch (error) {
        console.error('Error updating student dropdown:', error);
    }
}

function updateEnrollCourseDropdown() {
    try {
        const select = document.getElementById('enrollCourse');
        if (!select) return;
        if (!courses || courses.length === 0) {
            select.innerHTML = '<option value="">No courses available</option>';
            return;
        }
        select.innerHTML = '<option value="">Select Course</option>' +
            courses.map(course => {
                const capacity = course.capacity || 30;
                const enrolledCount = course.enrolled_count || 0;
                const available = Math.max(0, capacity - enrolledCount);
                return `<option value="${course.course_id || ''}">${course.course_code || 'N/A'} - ${course.course_name || 'N/A'} (${available} seats available)</option>`;
            }).join('');
    } catch (error) {
        console.error('Error updating course dropdown:', error);
    }
}

async function handleEnrollSubmit(e) {
    e.preventDefault();
    
    try {
        const studentId = parseInt(document.getElementById('enrollStudent').value);
        const courseId = parseInt(document.getElementById('enrollCourse').value);

        // Validation
        if (!studentId || isNaN(studentId)) {
            showError('Please select a student');
            return;
        }

        if (!courseId || isNaN(courseId)) {
            showError('Please select a course');
            return;
        }

        const enrollmentData = {
            student_id: studentId,
            course_id: courseId
        };

        const response = await fetch(`${API_BASE}/enrollments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(enrollmentData)
        });

        const data = await response.json();

        if (response.ok) {
            closeModal('enrollModal');
            const form = document.getElementById('enrollForm');
            if (form) form.reset();
            await Promise.all([
                loadEnrollments(),
                loadCourses(),
                loadStatistics()
            ]);
            updateDashboard();
            showSuccess('Student enrolled successfully');
        } else {
            showError(data.error || 'Failed to enroll student');
        }
    } catch (error) {
        console.error('Error enrolling student:', error);
        showError('Failed to enroll student. Please try again.');
    }
}

async function dropEnrollment(enrollmentId) {
    if (!enrollmentId) {
        showError('Invalid enrollment ID');
        return;
    }

    if (!confirm('Are you sure you want to drop this enrollment?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/enrollments/${enrollmentId}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (response.ok) {
            await Promise.all([
                loadEnrollments(),
                loadCourses(),
                loadStatistics()
            ]);
            updateDashboard();
            showSuccess('Enrollment dropped successfully');
        } else {
            showError(data.error || 'Failed to drop enrollment');
        }
    } catch (error) {
        console.error('Error dropping enrollment:', error);
        showError('Failed to drop enrollment. Please try again.');
    }
}

// ========== STATISTICS ==========

async function loadStatistics() {
    try {
        const response = await fetch(`${API_BASE}/statistics`);
        const stats = await response.json();
        
        document.getElementById('totalStudents').textContent = stats.total_students;
        document.getElementById('totalCourses').textContent = stats.total_courses;
        document.getElementById('totalEnrollments').textContent = stats.total_enrollments;
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

function updateDashboard() {
    // Recent enrollments
    const recentEnrollments = enrollments
        .filter(e => e.status === 'enrolled')
        .slice(0, 5)
        .map(e => `
            <div style="padding: 10px; border-bottom: 1px solid #e9ecef;">
                <strong>${e.student_name}</strong> enrolled in <strong>${e.course_code}</strong>
                <div style="font-size: 0.85em; color: #666;">${new Date(e.enrolled_at).toLocaleDateString()}</div>
            </div>
        `).join('');
    
    document.getElementById('recentEnrollments').innerHTML = 
        recentEnrollments || '<p style="color: #999;">No recent enrollments</p>';

    // Course capacity
    const capacityInfo = courses
        .map(c => {
            const percent = (c.enrolled_count / c.capacity) * 100;
            return `
                <div style="margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>${c.course_code}</span>
                        <span>${c.enrolled_count}/${c.capacity}</span>
                    </div>
                    <div class="capacity-bar">
                        <div class="capacity-fill ${percent >= 100 ? 'full' : ''}" style="width: ${Math.min(percent, 100)}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    
    document.getElementById('courseCapacity').innerHTML = 
        capacityInfo || '<p style="color: #999;">No courses available</p>';
}

// ========== MODAL FUNCTIONS ==========

function showModal(modalId) {
    try {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
        } else {
            console.error('Modal not found:', modalId);
            showError('Unable to open form. Please refresh the page.');
        }
    } catch (error) {
        console.error('Error showing modal:', error);
        showError('Unable to open form. Please refresh the page.');
    }
}

function closeModal(modalId) {
    try {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
        if (modalId === 'studentModal') {
            resetStudentForm();
        } else if (modalId === 'courseModal') {
            resetCourseForm();
        } else if (modalId === 'instructorModal') {
            resetInstructorForm();
        }
    } catch (error) {
        console.error('Error closing modal:', error);
    }
}

// ========== UTILITY FUNCTIONS ==========

function showSuccess(message) {
    showToast(message, 'success');
}

function showError(message) {
    showToast(message, 'error');
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) {
        // Fallback to alert if toast container doesn't exist
        alert(type === 'error' ? 'Error: ' + message : message);
        return;
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;

    container.appendChild(toast);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.animation = 'slideInRight 0.3s reverse';
            setTimeout(() => toast.remove(), 300);
        }
    }, 5000);
}

// Make functions available globally
window.viewStudentEnrollments = viewStudentEnrollments;
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.viewCourseEnrollments = viewCourseEnrollments;
window.editCourse = editCourse;
window.deleteCourse = deleteCourse;
window.dropEnrollment = dropEnrollment;
window.editInstructor = editInstructor;
window.showModal = showModal;
window.closeModal = closeModal;

