@echo off
chcp 65001 >nul
echo =========================================
echo   GoalBet 快速更新網站
echo =========================================
echo.

cd /d "d:\世足網站"

echo [步驟 1] 檢查變更...
git status

echo.
echo [步驟 2] 添加所有變更...
git add .

echo.
echo [步驟 3] 提交變更...
set /p commit_msg="請輸入變更描述: "
git commit -m "%commit_msg%"

echo.
echo [步驟 4] 推送到 GitHub...
git push

echo.
echo =========================================
echo   完成！Render 會自動重新部署
echo   請等待 3-5 分鐘後訪問網站
echo =========================================
echo.
echo 網站網址: https://goalbet-2j4c.onrender.com
echo.
pause
