@echo off
echo ============================================
echo    Infinity Bank Backend Server (Simple)
echo ============================================
echo.

echo Starting Node.js backend server...
cd database

echo Installing dependencies...
call npm init -y >nul 2>&1
call npm install express mongoose cors >nul 2>&1

echo.
echo Starting server on http://localhost:3000...
echo.
echo Available endpoints:
echo - Database Viewer: http://localhost:3000/database-viewer
echo - API: http://localhost:3000/api/applications
echo.

node "ac-Backend Server.js"

pause