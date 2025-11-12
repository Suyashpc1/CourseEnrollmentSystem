# Quick Start Guide - Run on Chrome (localhost)

## Step-by-Step Instructions

### 1. Install Node.js Dependencies

Open a terminal/command prompt in the project folder and run:

```bash
npm install
```

This will install all required packages (Express, MySQL2, CORS, etc.)

### 2. Set Up MySQL Database

**Option A: Using MySQL Command Line**
```bash
mysql -u root -p
```
Enter password: `spc1234#`

Then run:
```sql
source database/schema.sql
```
Or exit MySQL and run:
```bash
mysql -u root -p < database/schema.sql
```

**Option B: Using MySQL Workbench or phpMyAdmin**
- Open MySQL Workbench or phpMyAdmin
- Connect with root user and password `spc1234#`
- Open and execute the `database/schema.sql` file

### 3. Verify MySQL is Running

Make sure your MySQL server is running:
- Windows: Check Services (search "Services" in Start menu, look for MySQL)
- Or test connection: `mysql -u root -p`

### 4. Start the Server

In the project folder, run:

```bash
node server.js
```

Or if you have nodemon installed:
```bash
npm start
```

You should see:
```
Connected to MySQL database
Server is running on http://localhost:3000
```

### 5. Open in Chrome

1. Open Google Chrome browser
2. Go to the address bar
3. Type: `http://localhost:3000`
4. Press Enter

The Course Enrollment System should now load in your browser!

## Troubleshooting

### Port 3000 Already in Use
If you get an error that port 3000 is in use:
- Change the port in `server.js` (line 8): `const PORT = process.env.PORT || 3001;`
- Then access: `http://localhost:3001`

### Database Connection Error
- Make sure MySQL is running
- Verify password is correct: `spc1234#`
- Check if database `course_enrollment` exists

### Cannot Find Module Error
- Run `npm install` again
- Make sure you're in the correct project folder

## What You'll See

Once opened in Chrome, you'll see:
- **Dashboard**: Statistics and quick actions
- **Students Tab**: Manage students
- **Courses Tab**: Manage courses
- **Enrollments Tab**: View all enrollments
- **Instructors Tab**: Manage instructors

Enjoy using the Course Enrollment System! 🎉


