@echo off
title بناء وتشغيل تطبيق Awqaf Ajloun Portals
color 0A

echo ==========================================
echo     🔧 بدء عملية بناء التطبيق ...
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

:: الانتقال إلى مجلد المشروع (تعديل المسار إذا لزم)
cd /d "%~dp0"

echo 🧩 تثبيت الحزم المطلوبة...
npm install
if %errorlevel% neq 0 (
    echo ❌ فشل في تثبيت الحزم.
    pause
    exit /b
)

echo.
echo ⚙️  تنفيذ أمر البناء...
npm run build
if %errorlevel% neq 0 (
    echo ❌ فشل في عملية البناء.
    pause
    exit /b
)

echo.
echo ✅ تم بناء التطبيق بنجاح!
echo 📁 المجلد الجاهز للرفع موجود في:
echo     %~dp0dist
echo.

echo ------------------------------------------
echo يمكنك الآن رفع مجلد "dist" إلى الخادم.
echo ------------------------------------------
pause
