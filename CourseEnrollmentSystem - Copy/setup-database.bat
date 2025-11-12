@echo off
echo Setting up Course Enrollment Database...
echo.
echo Please enter MySQL root password when prompted: spc1234#
echo.
mysql -u root -p < database/schema.sql
echo.
echo Database setup complete!
pause


