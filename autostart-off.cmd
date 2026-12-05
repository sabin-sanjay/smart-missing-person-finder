@echo off
rem Double-click to stop the Seen backend starting by itself when you log in.
del "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Seen backend.lnk" 2>nul
rem (also removes the shortcut from when the app was called Lumen)
del "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Lumen backend.lnk" 2>nul
echo.
echo Done. The Seen backend will no longer start by itself.
echo (You can still start it any time with start-backend.cmd.)
pause
