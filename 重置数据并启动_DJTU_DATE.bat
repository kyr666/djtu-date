@echo off
setlocal EnableExtensions
chcp 65001 >nul
title DJTU DATE 重置数据并启动器

set "ROOT=C:\Users\rog\Desktop\DJTU DATE"
cd /d "%ROOT%" || (
  echo 无法进入项目目录：%ROOT%
  pause
  exit /b 1
)

echo ==================================
echo DJTU DATE 重置数据并启动器
echo ==================================

echo 正在关闭残留 Node 进程...
taskkill /IM node.exe /F >nul 2>nul

if not exist ".env" (
  if exist ".env.example" (
    echo 未发现 .env，正在从 .env.example 创建...
    copy /Y ".env.example" ".env" >nul
    if errorlevel 1 (
      echo 创建 .env 失败，请手动检查权限。
      pause
      exit /b 1
    )
  ) else (
    echo 未发现 .env 或 .env.example，请先配置环境变量。
    pause
    exit /b 1
  )
)

if not exist "node_modules" (
  echo 未发现 node_modules，正在安装依赖...
  call npm install
  if errorlevel 1 goto :fail
)

echo 正在清理旧的构建缓存...
call node scripts\clean-artifacts.mjs
if errorlevel 1 goto :fail

set "PORT_PID="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":3000 .*LISTENING"') do set "PORT_PID=%%P"
if defined PORT_PID (
  echo [提示] 3000 端口当前被 PID %PORT_PID% 占用，若启动失败请先处理该进程。
)

echo 正在生成 Prisma Client...
call npm run prisma:generate
if errorlevel 1 goto :fail

echo 正在同步数据库结构...
call npm run db:push
if errorlevel 1 goto :fail

echo 正在重置并写入演示数据...
call npm run db:seed
if errorlevel 1 goto :fail

echo 正在打开浏览器...
start "" "http://localhost:3000"

echo 正在启动 DJTU DATE...
call npm run dev
if errorlevel 1 goto :fail

echo.
echo 开发服务器已退出。
pause
goto :end

:fail
echo.
echo 启动失败，请查看上方错误信息。
pause

:end
endlocal
exit /b %errorlevel%
