@echo off
chcp 65001 >nul
title GoalBet 服務器
color 0A

echo.
echo ═══════════════════════════════════════════
echo   GoalBet - 2026 FIFA 世界盃預測活動
echo ═══════════════════════════════════════════
echo.
echo 正在啟動服務器...
echo.

py server.py

if errorlevel 1 (
    echo.
    echo ❌ 服務器啟動失敗！
    echo.
    echo 可能原因：
    echo 1. 未安裝 Python
    echo 2. 未安裝 Flask 套件
    echo.
    echo 解決方法：
    echo 1. 安裝 Python: https://www.python.org/
    echo 2. 安裝 Flask: pip install flask flask-cors
    echo.
    pause
) else (
    echo.
    echo 服務器已停止
    pause
)
