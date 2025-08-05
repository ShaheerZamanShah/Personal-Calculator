@echo off
echo ===============================================
echo   Professional Calculator - React Setup
echo ===============================================
echo.

echo Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo Error: Failed to install frontend dependencies
    pause
    exit /b 1
)

cd ..
echo.
echo ===============================================
echo   Setup completed successfully!
echo ===============================================
echo.
echo To start the application:
echo   Run: npm run dev
echo.
echo The application will be available at:
echo   - Frontend: http://localhost:3000
echo.
echo Features:
echo   - Professional calculator with history
echo   - Local storage for calculation history
echo   - Responsive design for all devices
echo.
pause
