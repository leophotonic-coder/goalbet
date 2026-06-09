==============================================
  GoalBet - GitHub 快速部署說明
==============================================

📦 已準備好的部署檔案：
--------------------
✅ requirements.txt   - Python 套件依賴
✅ Procfile          - 啟動配置（使用 gunicorn）
✅ .gitignore        - Git 忽略檔案配置
✅ server.py         - 已修改支援雲端部署（環境變數 PORT）
✅ goalbet.db        - 完整資料庫（包含所有賽程）

🚀 快速開始（3 個步驟）：
--------------------

步驟 1: 上傳到 GitHub
   - 雙擊執行 "快速部署.bat"
   - 或手動執行以下命令：
     git init
     git add .
     git commit -m "Initial commit"
   
   - 前往 https://github.com/new 創建新儲存庫
     名稱: goalbet
     類型: Private（私有）
   
   - 連接並推送：
     git remote add origin https://github.com/你的用戶名/goalbet.git
     git branch -M main
     git push -u origin main

步驟 2: 部署到 Render.com
   - 前往 https://render.com 
   - 使用 GitHub 帳號登入
   - 點擊 "New +" → "Web Service"
   - 選擇 goalbet 儲存庫
   - 配置：
     Runtime: Python 3
     Build Command: pip install -r requirements.txt
     Start Command: gunicorn server:app
     Instance Type: Free
   - 點擊 "Create Web Service"

步驟 3: 訪問你的網站
   - 部署完成後會獲得網址（約 3-5 分鐘）
   - 前台: https://你的專案名.onrender.com
   - 後台: https://你的專案名.onrender.com/admin.html

📖 完整指南：
--------------------
請參考 "GitHub部署指南.md" 以獲得詳細步驟、故障排除和進階設定。

⚠️  重要提醒：
--------------------
1. 免費方案在 15 分鐘無活動後會休眠
2. 休眠後首次訪問需要 30-90 秒喚醒
3. 資料庫檔案在免費方案不持久化（重啟後恢復到初始狀態）
4. 建議升級到付費方案（$7/月）以獲得持久化和更好效能

🔄 更新網站：
--------------------
修改代碼後執行：
   git add .
   git commit -m "描述修改內容"
   git push

Render 會自動偵測並重新部署！

需要協助？查看 GitHub部署指南.md 或聯繫技術支援。
