@echo off
cd /d "%~dp0"
node serve.cjs
if errorlevel 1 pause
