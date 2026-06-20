@echo off
echo Starting PBL Management System...
echo.
echo Installing dependencies...
call npm run install:all
echo.
echo Starting development servers...
echo Frontend will be available at: http://localhost:5173
echo Backend API will be available at: http://localhost:5000
echo.
call npm run dev:all
