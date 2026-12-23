@echo off
setlocal
cd /d "%~dp0"
set "NODE_OPTIONS=--use-system-ca"
set "PORT=4173"
echo Wildwuchs - http://localhost:4173/
echo Zum Spielen dieses Fenster offen lassen. Strg+C beendet den Server.
node -e "fetch('http://127.0.0.1:4173/').then(r=>r.text()).then(s=>process.exit(/wildwuchs/i.test(s)?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://localhost:4173/"
  exit /b
)
start "" /b node -e "let n=0;const check=()=>fetch('http://127.0.0.1:4173/').then(r=>r.text()).then(s=>{if(/wildwuchs/i.test(s))require('node:child_process').execFile('explorer.exe',['http://localhost:4173/'])}).catch(()=>{if(++n<90)setTimeout(check,500)});check()"
call npm.cmd run -s serve
if errorlevel 1 pause
