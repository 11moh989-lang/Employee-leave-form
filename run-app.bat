@echo off
title تشغيل تطبيق Awqaf Ajloun Portals محليًا
color 0B

echo ==========================================
echo     🚀 تشغيل تطبيق Awqaf Ajloun Portals
echo ==========================================
echo.

:: التأكد من وجود npm
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ لم يتم العثور على NPM. يرجى تثبيت Node.js أولاً من:
    echo https://nodejs.org/
    pause
    exit /b
)

:: الانتقال إلى مجلد المشروع
cd /d "%~dp0"

echo ⚙️  التأكد من وجود الحزم...
npm install >nul

echo.
echo 🚀 تشغيل التطبيق محليًا...
npm run preview

echo.
echo ------------------------------------------
echo 🌐 افتح الرابط التالي في متصفحك:
echo     http://localhost:5173/
echo ------------------------------------------
pause
