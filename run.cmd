@echo off
cd /d "%~dp0"
if "%1"=="chain" (
  cd packages\hardhat
  node node_modules/hardhat/dist/src/cli.js node --network hardhat --hostname 127.0.0.1
  exit /b
)
if "%1"=="start" (
  cd packages\nextjs
  node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1
  exit /b
)
node .yarn/releases/yarn-4.18.1.cjs %*


