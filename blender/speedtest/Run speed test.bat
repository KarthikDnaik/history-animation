@echo off
cd /d "%~dp0"
set "B="
for /d %%i in ("C:\Program Files\Blender Foundation\Blender*" "D:\Blender*" "D:\Program Files\Blender Foundation\Blender*" "%~dp0blender*") do if exist "%%i\blender.exe" set "B=%%i\blender.exe"
if not defined B (echo Blender was not found. Install it first, then run this again. & pause & exit /b)
echo Testing with "%B%"
"%B%" -b deal_test.blend -P speedtest.py
echo Finished. You can close this window.
pause
