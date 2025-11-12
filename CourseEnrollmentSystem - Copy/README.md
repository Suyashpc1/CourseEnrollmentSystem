# Course Enrollment System

A full-stack web application for managing course enrollments, built with Node.js, Express, MySQL, HTML, CSS, and JavaScript.

## Features

- **Student Management**: Add, edit, delete, and search students
- **Course Management**: Create and manage courses with instructors
- **Instructor Management**: Add and manage instructors
- **Enrollment System**: Enroll students in courses with capacity management
- **Dashboard**: View statistics and recent enrollments
- **Search Functionality**: Search students and courses
- **Course Capacity**: Visual capacity indicators for each course
- **Enrollment Viewing**: View all enrollments, student enrollments, and course enrollments

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm (Node Package Manager)

## Installation

1. **Clone or navigate to the project directory**

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up the database**:
   - Make sure MySQL is running
   - Login to MySQL with root user:
     ```bash
     mysql -u root -p
     ```
   - Enter password: `spc1234#`
   - Run the schema file:
     ```bash
     source database/schema.sql
     ```
   - Or import it directly:
     ```bash
     mysql -u root -p < database/schema.sql
     ```

4. **Start the server**:
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

## Database Configuration

The database configuration is set in `server.js`. Default settings:
- Host: localhost
- User: root
- Password: spc1234#
- Database: course_enrollment

To change the configuration, modify the `dbConfig` object in `server.js` or use environment variables with a `.env` file.

## Project Structure

```
CourseEnrollmentSystem/
│
├── database/
│   └── schema.sql          # Database schema and sample data
│
├── public/
│   ├── css/
│   │   └── style.css       # Stylesheet
│   ├── js/
│   │   └── app.js          # Frontend JavaScript
│   └── index.html          # Main HTML file
│
├── server.js               # Express server and API endpoints
├── package.json            # Node.js dependencies
└── README.md              # This file
```

## API Endpoints

### Students
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student by ID
- `POST /api/students` - Create new student
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create new course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Instructors
- `GET /api/instructors` - Get all instructors
- `POST /api/instructors` - Create new instructor

### Enrollments
- `GET /api/enrollments` - Get all enrollments
- `GET /api/enrollments/student/:studentId` - Get enrollments by student
- `GET /api/enrollments/course/:courseId` - Get enrollments by course
- `POST /api/enrollments` - Enroll student in course
- `DELETE /api/enrollments/:id` - Drop enrollment
- `PUT /api/enrollments/:id/grade` - Update enrollment grade

### Search
- `GET /api/search/students?q=query` - Search students
- `GET /api/search/courses?q=query` - Search courses

### Statistics
- `GET /api/statistics` - Get dashboard statistics

## Usage

1. **Add Students**: Navigate to the Students tab and click "Add Student"
2. **Add Courses**: Navigate to the Courses tab and click "Add Course"
3. **Add Instructors**: Navigate to the Instructors tab and click "Add Instructor"
4. **Enroll Students**: Use the "Enroll Student" button from the dashboard or enrollments tab
5. **View Enrollments**: Check the Enrollments tab to see all enrollments
6. **Search**: Use the search boxes to find students or courses quickly

## Features in Detail

### Course Capacity Management
- Each course has a maximum capacity
- The system prevents enrollment when a course is full
- Visual capacity bars show enrollment status
- Real-time capacity updates

### Enrollment Status
- **Enrolled**: Active enrollment
- **Dropped**: Student dropped the course
- **Completed**: Course completed (with grade)

### Dashboard
- Statistics overview
- Recent enrollments
- Course capacity visualization

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check username and password in `server.js`
- Ensure the database `course_enrollment` exists

### Port Already in Use
- Change the PORT in `server.js` or set environment variable
- Default port is 3000

### Module Not Found
- Run `npm install` to install all dependencies

## License

This project is open source and available under the MIT License.

## Author

Created as a course enrollment system project.
