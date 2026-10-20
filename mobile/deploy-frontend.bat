@echo off
setlocal

REM ---- Edit these two lines ----
set EXPO_PUBLIC_API_URL=https://qivra-amber.vercel.app
set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
REM ------------------------------

cd /d C:\Users\goodl\VeloceQivra\mobile || goto :fail

call npx expo export --platform web --clear || goto :fail

cd dist || goto :fail
call npx vercel --prod || goto :fail

echo.
echo Deployed successfully.
pause
exit /b 0

:fail
echo.
echo Deploy FAILED. Scroll up to see the error.
pause
exit /b 1
