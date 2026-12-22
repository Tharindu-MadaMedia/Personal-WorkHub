
@echo off
title Personal Work Hub - Synchronization

cd /d "D:\Development\SPFx\Personal-WorkHub"

echo Starting Personal Work Hub synchronization...
echo.

"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -File "D:\Development\SPFx\Personal-WorkHub\Scripts\Sync-ProjectStatus.ps1" -Apply

echo.
echo ========================================
echo PowerShell exit code: %ERRORLEVEL%
echo ========================================
echo.

pause