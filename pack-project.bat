@echo off
rem Zips the project for sharing with an AI: no dependencies, build output, or secrets.
rem Put this file in the project root (next to backend, mobile, docs). Double-click or run it.
cd /d "%~dp0"
set OUT=..\VeloceQivra-ai.zip
if exist "%OUT%" del "%OUT%"

tar -a -cf "%OUT%" ^
  --exclude=node_modules --exclude=.git --exclude=.expo --exclude=.next --exclude=.gradle ^
  --exclude=build --exclude=dist --exclude=coverage --exclude=Pods --exclude=.idea --exclude=.vscode --exclude=.claude --exclude=.vercel --exclude=*.tsbuildinfo ^
  --exclude=.env --exclude=.env.local --exclude=.env.development --exclude=.env.production --exclude=.env.test ^
  --exclude=*.pem --exclude=*.key --exclude=*.jks --exclude=*.keystore --exclude=*service-account*.json ^
  --exclude=*.zip --exclude=*.log --exclude=package-lock.json --exclude=.DS_Store ^
  .


if errorlevel 1 (echo Failed.) else (echo Created %OUT% & dir "%OUT%" | find "zip")
pause
