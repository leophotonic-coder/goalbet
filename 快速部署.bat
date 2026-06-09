@echo off
chcp 65001 >nul
echo =========================================
echo   GoalBet GitHub 快速部署工具
echo =========================================
echo.

echo [步驟 1] 初始化 Git 儲存庫...
git init

echo.
echo [步驟 2] 添加所有檔案...
git add .

echo.
echo [步驟 3] 提交變更...
git commit -m "Initial commit - GoalBet v1.0"

echo.
echo =========================================
echo   完成本地 Git 設定！
echo =========================================
echo.
echo 接下來請執行以下步驟：
echo.
echo 1. 前往 https://github.com/new 創建新儲存庫
echo    - 儲存庫名稱: goalbet
echo    - 設定為 Private（私有）
echo.
echo 2. 創建完成後，執行以下命令：
echo    git remote add origin https://github.com/你的用戶名/goalbet.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo 3. 前往 https://render.com 使用 GitHub 登入
echo.
echo 4. 創建 Web Service 並選擇你的 goalbet 儲存庫
echo.
echo 詳細步驟請參考 GitHub部署指南.md
echo.
pause
