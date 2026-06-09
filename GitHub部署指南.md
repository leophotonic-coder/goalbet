# GoalBet 網路部署指南 - GitHub + Render.com

## 📋 部署概述

本指南將協助你使用 **GitHub + Render.com** 快速部署 GoalBet 到網路上，完全免費且簡單！

### 部署架構
- **代碼託管**: GitHub（免費）
- **網站託管**: Render.com（免費方案，每月 750 小時）
- **自動部署**: 推送到 GitHub 後自動更新網站

---

## 🚀 快速部署流程（15 分鐘完成）

### 步驟 1: 準備 GitHub 帳號

1. 前往 [GitHub](https://github.com) 註冊帳號（如已有帳號請登入）
2. 下載並安裝 [Git](https://git-scm.com/downloads)（如已安裝可跳過）

---

### 步驟 2: 上傳專案到 GitHub

#### 方法 A: 使用命令列（推薦）

打開命令提示字元（CMD）或 PowerShell，執行以下命令：

```bash
# 1. 進入專案目錄
cd d:\世足網站

# 2. 初始化 Git 儲存庫
git init

# 3. 添加所有檔案（.gitignore 會自動排除不需要的檔案）
git add .

# 4. 提交變更
git commit -m "Initial commit - GoalBet v1.0"

# 5. 在 GitHub 上創建新儲存庫
# 前往 https://github.com/new 創建名為 "goalbet" 的新儲存庫
# 設定為 Private（私有）以保護你的代碼

# 6. 連接到 GitHub 儲存庫（替換 YOUR_USERNAME 為你的 GitHub 用戶名）
git remote add origin https://github.com/YOUR_USERNAME/goalbet.git

# 7. 推送代碼到 GitHub
git branch -M main
git push -u origin main
```

#### 方法 B: 使用 GitHub Desktop（圖形介面）

1. 下載 [GitHub Desktop](https://desktop.github.com/)
2. 登入你的 GitHub 帳號
3. 點擊 "File" > "Add Local Repository"
4. 選擇專案資料夾 `d:\世足網站`
5. 點擊 "Publish repository" 上傳到 GitHub

---

### 步驟 3: 在 Render.com 部署網站

1. **註冊 Render 帳號**
   - 前往 [Render.com](https://render.com)
   - 使用 GitHub 帳號快速登入（推薦）

2. **創建 Web Service**
   - 點擊 "New +" → 選擇 "Web Service"
   - 選擇你的 GitHub 儲存庫 `goalbet`
   - 授權 Render 訪問該儲存庫

3. **配置部署設定**
   ```
   Name: goalbet（或你想要的名稱）
   Region: Singapore（選擇離台灣最近的區域）
   Branch: main
   Runtime: Python 3
   Build Command: pip install -r requirements.txt
   Start Command: gunicorn server:app
   ```

4. **選擇免費方案**
   - Instance Type: 選擇 "Free"
   - 免費方案限制：
     - 每月 750 小時（足夠個人使用）
     - 15 分鐘無活動後會休眠
     - 第一次訪問需要 1-2 分鐘喚醒

5. **環境變數設定（選擇性）**
   - 點擊 "Advanced" 
   - 添加環境變數（如果需要）：
     ```
     FLASK_ENV = production
     ```

6. **點擊 "Create Web Service"**
   - Render 會自動開始部署
   - 部署過程約 3-5 分鐘
   - 完成後會顯示你的網站網址

---

## 🌐 訪問你的網站

部署成功後，你會獲得一個網址：

```
前台: https://goalbet-xxxxx.onrender.com
後台: https://goalbet-xxxxx.onrender.com/admin.html
```

**重要提醒**:
- 免費方案在 15 分鐘無活動後會休眠
- 第一次訪問或休眠後訪問需要等待 30-90 秒喚醒
- 如需 24/7 運行，升級到付費方案（$7/月）

---

## 🔄 如何更新網站

每次修改代碼後，只需執行：

```bash
# 1. 進入專案目錄
cd d:\世足網站

# 2. 添加修改的檔案
git add .

# 3. 提交變更
git commit -m "描述你的修改內容"

# 4. 推送到 GitHub
git push

# Render 會自動偵測並重新部署（約 3-5 分鐘）
```

---

## 📊 資料庫處理

### 選項 1: 使用現有資料庫（推薦）

預設情況下，會使用專案中的 `goalbet.db` 檔案，包含所有賽程和數據。

### 選項 2: 雲端資料庫（進階）

如果需要資料持久化或多實例共享，可以升級到：
- **Render PostgreSQL**（免費 90 天）
- **PlanetScale MySQL**（免費方案）
- **Supabase**（免費方案）

---

## ⚙️ 進階設定

### 自訂網域名稱

1. 在 Render 專案頁面點擊 "Settings"
2. 找到 "Custom Domain" 區域
3. 添加你的網域名稱（需要先購買網域）
4. 按照指示設定 DNS 記錄

### 設定 HTTPS

Render 自動提供免費 SSL 憑證（Let's Encrypt），無需額外設定。

### 監控與日誌

- 點擊 "Logs" 查看即時日誌
- 點擊 "Metrics" 查看效能指標
- 設定郵件通知以接收部署狀態

---

## 🐛 故障排除

### 問題 1: 部署失敗

**解決方法**:
1. 檢查 Render Logs 中的錯誤訊息
2. 確認 `requirements.txt` 和 `Procfile` 檔案存在
3. 確認 `server.py` 沒有語法錯誤

### 問題 2: 網站無法訪問

**解決方法**:
1. 確認部署狀態為 "Live"（綠色）
2. 如果是首次訪問或休眠後，等待 30-90 秒
3. 檢查瀏覽器控制台是否有錯誤

### 問題 3: 資料庫數據丟失

**原因**: 免費方案的檔案系統不持久化

**解決方法**:
1. 升級到付費方案
2. 或使用雲端資料庫（PostgreSQL/MySQL）

### 問題 4: 推送到 GitHub 失敗

**解決方法**:
```bash
# 如果提示認證失敗，使用 Personal Access Token
# 前往 GitHub Settings > Developer settings > Personal access tokens
# 生成新 token 並在推送時使用該 token 作為密碼
```

---

## 💡 效能優化建議

1. **啟用 Render 的持續運行**（付費方案）
   - 避免冷啟動延遲
   - 提供更好的用戶體驗

2. **設定 CDN**（選擇性）
   - 使用 Cloudflare 加速靜態資源
   - 提升全球訪問速度

3. **資料庫優化**
   - 考慮遷移到 PostgreSQL
   - 設定資料庫連接池

---

## 📞 需要協助？

如果遇到問題：

1. **查看 Render 文檔**: https://render.com/docs
2. **查看 Flask 部署指南**: https://flask.palletsprojects.com/en/latest/deploying/
3. **檢查專案日誌**: Render Dashboard > Logs

---

## ✅ 部署檢查清單

在部署前，請確認：

- [ ] 已安裝 Git
- [ ] 已創建 GitHub 帳號
- [ ] 已創建 Render 帳號
- [ ] `.gitignore` 檔案已存在
- [ ] `requirements.txt` 檔案已存在
- [ ] `Procfile` 檔案已存在
- [ ] `server.py` 已修改為支援環境變數
- [ ] 已測試本地運行正常

---

## 🎉 恭喜！

完成以上步驟後，你的 GoalBet 網站就成功部署到網路上了！

**你的網站特色**:
✅ 全球訪問  
✅ 自動 HTTPS  
✅ 自動部署  
✅ 完全免費（免費方案）  
✅ 99.9% 正常運行時間  

享受你的世界盃預測網站吧！⚽🏆
