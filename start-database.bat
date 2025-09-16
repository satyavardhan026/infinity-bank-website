@echo off
echo ============================================
echo    Infinity Bank Database Setup
echo ============================================
echo.

echo 1. Starting MongoDB server...
echo    Make sure MongoDB is installed on your system
echo    If MongoDB is not installed, download it from: https://www.mongodb.com/try/download/community
echo.

REM Check if MongoDB is installed
where mongod >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo ERROR: MongoDB is not installed or not in PATH
    echo Please install MongoDB and try again
    pause
    exit /b 1
)

echo Starting MongoDB server on default port 27017...
start "MongoDB Server" cmd /k "mongod --dbpath ./data/db"

echo.
echo 2. Waiting for MongoDB to start...
timeout /t 5 >nul

echo.
echo 3. Installing Node.js dependencies...
cd database
npm init -y >nul 2>&1
npm install express mongoose cors >nul 2>&1

echo.
echo 4. Starting Node.js backend server...
start "Backend Server" cmd /k "node ac-Backend Server.js"

echo.
echo 5. Servers started successfully!
echo.
echo ============================================
echo    Access Points:
echo ============================================
echo    Database Viewer: http://localhost:3000/database-viewer
echo    API Endpoints:
echo    - All Applications: http://localhost:3000/api/applications
echo    - Statistics: http://localhost:3000/api/stats
echo    - Search Account: http://localhost:3000/api/search/[ACCOUNT_NUMBER]
echo ============================================
echo.

echo Opening Database Viewer in your default browser...
timeout /t 3 >nul
start http://localhost:3000/database-viewer

echo.
echo Press any key to close this window...
pause >nul