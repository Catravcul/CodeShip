@echo off
rem Double click: updates this copy and opens the game at http://localhost:5173 (docs/web-local.md).
title CodeShip en local
node "%~dp0scripts\web-local.mjs" %*
pause
