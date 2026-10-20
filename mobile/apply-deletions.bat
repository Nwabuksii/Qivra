@echo off
rem Run once from the "mobile" folder, AFTER copying this package over your project.
rem Removes the Expo starter files the new design no longer uses, then installs the 3 new packages.
cd /d "%~dp0"
del /q src\app\explore.tsx
del /q src\components\app-tabs.tsx
del /q src\components\app-tabs.web.tsx
del /q src\components\animated-icon.tsx
del /q src\components\animated-icon.web.tsx
del /q src\components\animated-icon.module.css
del /q src\components\external-link.tsx
del /q src\components\hint-row.tsx
del /q src\components\themed-text.tsx
del /q src\components\themed-view.tsx
del /q src\components\web-badge.tsx
del /q src\components\tabs\account.tsx
del /q src\components\tabs\legacy-styles.ts
del /q src\global.css
rmdir /s /q src\components\ui
rmdir /s /q src\hooks
rmdir /s /q src\constants
call npx expo install @expo-google-fonts/instrument-sans @expo-google-fonts/instrument-serif react-native-svg
echo Done. Now run: npx expo start -c
