# 2026 FIFA 世界盃預測活動 - 開發規格文件

**版本**: 1.0  
**最後更新**: 2026-05-13  
**目標對象**: 前端工程師、後端工程師、活動設計人員

---

## 📋 目錄

1. [專案概述](#專案概述)
2. [技術架構](#技術架構)
3. [資料庫結構](#資料庫結構)
4. [API 端點規格](#api-端點規格)
5. [前端架構](#前端架構)
6. [活動流程](#活動流程)
7. [部署說明](#部署說明)

---

## 1. 專案概述

### 1.1 專案目標
開發一個世界盃預測競猜平台，結合預測遊戲與趣味小遊戲，提供玩家預測比賽結果、累積金幣、兌換獎品的完整體驗。

### 1.2 核心功能
- ✅ 比賽預測系統（1賠1賠率）
- ✅ 射門小遊戲（每日3次機會）
- ✅ 每日簽到獎勵
- ✅ 金幣系統與獎品兌換
- ✅ 排行榜系統
- ✅ 多語言支援（中文、英文、日文）

### 1.3 技術棧

#### 前端
- **框架**: Vanilla JavaScript (ES6+)
- **樣式**: CSS3 (CSS Variables, Flexbox, Grid)
- **圖示**: Font Awesome 6.4.0
- **字體**: Noto Sans TC, Inter
- **多語言**: 自建 i18n 系統

#### 後端
- **語言**: Python 3.x
- **框架**: Flask
- **資料庫**: SQLite3
- **部署**: 單機部署（可擴展至雲端）

---

## 2. 技術架構

### 2.1 系統架構圖

```
┌─────────────────────────────────────────────────────────┐
│                      前端層 (Frontend)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │ index.html│  │  app.js  │  │styles.css│  │ i18n.js │ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP/AJAX
                         ▼
┌─────────────────────────────────────────────────────────┐
│                    後端層 (Backend)                       │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Flask Application                    │   │
│  │  ┌────────────┐  ┌────────────┐  ┌───────────┐  │   │
│  │  │ API Routes │  │  Business  │  │   Auth    │  │   │
│  │  │            │  │   Logic    │  │  Handler  │  │   │
│  │  └────────────┘  └────────────┘  └───────────┘  │   │
│  └──────────────────────┬───────────────────────────┘   │
│                         │                                │
│                         ▼                                │
│  ┌──────────────────────────────────────────────────┐   │
│  │              SQLite Database                      │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌────────┐ │   │
│  │  │ players │ │ matches │ │  bets   │ │rewards │ │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └────────┘ │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### 2.2 資料流程

#### 2.2.1 登入流程
```
用戶輸入 Player ID
    ↓
檢查 Player 是否存在 (POST /api/check-player)
    ↓
├─ 存在且有密碼 → 要求輸入密碼
│       ↓
│   驗證密碼 (POST /api/login)
│       ↓
│   返回玩家資料 + 金幣數
│
└─ 不存在或無密碼 → 要求設定密碼
        ↓
    創建/更新玩家 (POST /api/login with is_setup=true)
        ↓
    返回玩家資料 + 金幣數
```

#### 2.2.2 預測流程
```
用戶選擇比賽 + 預測隊伍 + 押注金額
    ↓
前端驗證（金幣是否足夠、比賽是否已開始）
    ↓
發送預測請求 (POST /api/bets)
    ↓
後端驗證
├─ 檢查玩家金幣
├─ 檢查比賽狀態
├─ 檢查是否已預測
└─ 扣除金幣
    ↓
創建 bet 記錄
    ↓
返回成功訊息
```

#### 2.2.3 比賽結算流程
```
管理員更新比賽結果 (POST /api/admin/match/{id}/result)
    ↓
更新 match 表（score_a, score_b, winner, status='finished'）
    ↓
觸發結算邏輯
    ↓
查詢該比賽的所有 bets
    ↓
遍歷每個 bet
├─ 預測正確 → result='win', 返還押注 + 獎金（1:1）
├─ 預測錯誤 → result='lose', 不返還
└─ 和局 → result='draw', 返還押注
    ↓
更新 players 表的 coins
    ↓
記錄 coin_logs
```

---


## 3. 資料庫結構

### 3.1 ER Diagram

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   players    │         │    bets      │         │   matches    │
├──────────────┤         ├──────────────┤         ├──────────────┤
│ id (PK)      │◄────────│ player_id    │────────►│ id (PK)      │
│ player_id    │         │ match_id     │         │ team_a       │
│ password     │         │ pick         │         │ team_b       │
│ coins        │         │ amount       │         │ flag_a       │
│ created_at   │         │ result       │         │ flag_b       │
│ is_active    │         │ created_at   │         │ group_name   │
│ last_ip      │         └──────────────┘         │ match_time   │
│ country      │                                   │ status       │
└──────────────┘                                   │ score_a      │
       │                                           │ score_b      │
       │                                           │ winner       │
       │                                           │ is_hot       │
       │                                           └──────────────┘
       │
       │         ┌──────────────┐
       └────────►│  coin_logs   │
                 ├──────────────┤
                 │ id (PK)      │
                 │ player_id    │
                 │ amount       │
                 │ reason       │
                 │ created_at   │
                 └──────────────┘
       │
       │         ┌──────────────┐         ┌──────────────┐
       └────────►│reward_claims │────────►│   rewards    │
                 ├──────────────┤         ├──────────────┤
                 │ id (PK)      │         │ id (PK)      │
                 │ player_id    │         │ name         │
                 │ reward_id    │         │ cost         │
                 │ created_at   │         │ image        │
                 └──────────────┘         │ stock        │
                                          │ is_active    │
                                          └──────────────┘
```

### 3.2 資料表詳細說明

#### 3.2.1 players（玩家表）
| 欄位名稱 | 型別 | 說明 | 約束 |
|---------|------|------|------|
| id | INTEGER | 自增主鍵 | PRIMARY KEY |
| player_id | TEXT | 玩家 ID（8-9碼） | UNIQUE, NOT NULL |
| password | TEXT | 密碼（加密） | NULL（首次登入設定） |
| coins | INTEGER | 足球金幣數量 | DEFAULT 0 |
| created_at | TEXT | 創建時間 | DEFAULT datetime('now') |
| is_active | INTEGER | 是否啟用（0=封禁, 1=正常） | DEFAULT 1 |
| last_ip | TEXT | 最後登入 IP | NULL |
| country | TEXT | 國家/地區 | NULL |

**索引**: 
- `idx_player_id` ON player_id
- `idx_is_active` ON is_active

#### 3.2.2 matches（比賽表）
| 欄位名稱 | 型別 | 說明 | 約束 |
|---------|------|------|------|
| id | INTEGER | 自增主鍵 | PRIMARY KEY |
| team_a | TEXT | 隊伍 A 名稱 | NOT NULL |
| team_b | TEXT | 隊伍 B 名稱 | NOT NULL |
| flag_a | TEXT | 隊伍 A 旗幟 emoji | DEFAULT '' |
| flag_b | TEXT | 隊伍 B 旗幟 emoji | DEFAULT '' |
| group_name | TEXT | 小組名稱（如 A組、16強） | DEFAULT '' |
| match_time | TEXT | 比賽時間（UTC） | NOT NULL |
| status | TEXT | 狀態（upcoming/finished） | DEFAULT 'upcoming' |
| score_a | INTEGER | 隊伍 A 得分 | NULL |
| score_b | INTEGER | 隊伍 B 得分 | NULL |
| winner | TEXT | 獲勝隊伍名稱或'draw' | NULL |
| is_hot | INTEGER | 是否為熱門比賽 | DEFAULT 0 |
| created_at | TEXT | 創建時間 | DEFAULT datetime('now') |

**索引**:
- `idx_match_time` ON match_time
- `idx_status` ON status
- `idx_group_name` ON group_name

#### 3.2.3 bets（預測表）
| 欄位名稱 | 型別 | 說明 | 約束 |
|---------|------|------|------|
| id | INTEGER | 自增主鍵 | PRIMARY KEY |
| player_id | TEXT | 玩家 ID | NOT NULL, FK |
| match_id | INTEGER | 比賽 ID | NOT NULL, FK |
| pick | TEXT | 預測隊伍名稱 | NOT NULL |
| amount | INTEGER | 押注金額 | DEFAULT 100 |
| result | TEXT | 結果（pending/win/lose/draw） | DEFAULT 'pending' |
| created_at | TEXT | 創建時間 | DEFAULT datetime('now') |

**索引**:
- `idx_player_match` ON (player_id, match_id) UNIQUE
- `idx_match_id` ON match_id
- `idx_result` ON result

#### 3.2.4 coin_logs（金幣記錄表）
| 欄位名稱 | 型別 | 說明 | 約束 |
|---------|------|------|------|
| id | INTEGER | 自增主鍵 | PRIMARY KEY |
| player_id | TEXT | 玩家 ID | NOT NULL, FK |
| amount | INTEGER | 金幣變動量（正/負） | NOT NULL |
| reason | TEXT | 原因（daily_login/game_win/bet_win/bet_lose/reward_claim） | NOT NULL |
| created_at | TEXT | 創建時間 | DEFAULT datetime('now') |

**索引**:
- `idx_player_id` ON player_id
- `idx_created_at` ON created_at

#### 3.2.5 rewards（獎品表）
| 欄位名稱 | 型別 | 說明 | 約束 |
|---------|------|------|------|
| id | INTEGER | 自增主鍵 | PRIMARY KEY |
| name | TEXT | 獎品名稱 | NOT NULL |
| cost | INTEGER | 兌換所需金幣 | NOT NULL |
| image | TEXT | 獎品圖片 URL | DEFAULT '' |
| stock | INTEGER | 庫存數量（-1=無限） | DEFAULT -1 |
| is_active | INTEGER | 是否啟用 | DEFAULT 1 |

#### 3.2.6 reward_claims（獎品兌換記錄表）
| 欄位名稱 | 型別 | 說明 | 約束 |
|---------|------|------|------|
| id | INTEGER | 自增主鍵 | PRIMARY KEY |
| player_id | TEXT | 玩家 ID | NOT NULL, FK |
| reward_id | INTEGER | 獎品 ID | NOT NULL, FK |
| created_at | TEXT | 兌換時間 | DEFAULT datetime('now') |

**索引**:
- `idx_player_id` ON player_id
- `idx_reward_id` ON reward_id

---


## 4. API 端點規格

### 4.1 認證相關

#### POST /api/check-player
檢查玩家是否存在及是否已設定密碼

**Request Body:**
```json
{
  "player_id": "12345678"
}
```

**Response (200):**
```json
{
  "exists": true,
  "has_password": true
}
```

**Response (403) - 玩家被封禁:**
```json
{
  "error": "帳號異常，請聯繫客服"
}
```

---

#### POST /api/login
玩家登入或設定密碼

**Request Body (登入):**
```json
{
  "player_id": "12345678",
  "password": "mypassword",
  "is_setup": false
}
```

**Request Body (設定密碼):**
```json
{
  "player_id": "12345678",
  "password": "newpassword",
  "is_setup": true
}
```

**Response (200):**
```json
{
  "success": true,
  "coins": 100,
  "remaining_kicks": 3
}
```

**Response (401) - 密碼錯誤:**
```json
{
  "error": "密碼錯誤"
}
```

---

### 4.2 比賽相關

#### GET /api/matches
獲取所有比賽列表

**Response (200):**
```json
[
  {
    "id": 1,
    "team_a": "韓國",
    "team_b": "捷克",
    "flag_a": "🇰🇷",
    "flag_b": "🇨🇿",
    "group_name": "A組",
    "match_time": "2026-06-12 18:00:00",
    "status": "upcoming",
    "score_a": null,
    "score_b": null,
    "winner": null,
    "is_hot": 1
  }
]
```

---

#### GET /api/matches/{match_id}/count
獲取特定比賽的預測人數

**Response (200):**
```json
{
  "count": 156
}
```

---

### 4.3 預測相關

#### POST /api/bets
創建預測

**Request Body:**
```json
{
  "player_id": "12345678",
  "match_id": 1,
  "pick": "韓國",
  "amount": 10
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "預測成功！押注 10 足球金幣"
}
```

**Response (400) - 錯誤:**
```json
{
  "error": "金幣不足"
}
// 或
{
  "error": "比賽已開始，無法預測"
}
// 或
{
  "error": "您已經預測過這場比賽"
}
```

---

#### GET /api/bets/{player_id}
獲取玩家的所有預測記錄

**Response (200):**
```json
[
  {
    "id": 1,
    "match_id": 1,
    "team_a": "韓國",
    "team_b": "捷克",
    "flag_a": "🇰🇷",
    "flag_b": "🇨🇿",
    "pick": "韓國",
    "amount": 10,
    "result": "win",
    "match_time": "2026-06-12 18:00:00",
    "created_at": "2026-06-10 10:30:00"
  }
]
```

---

#### GET /api/bets/{player_id}/active
獲取玩家當前有效的預測（用於顯示已押注徽章）

**Response (200):**
```json
{
  "1": {
    "pick": "韓國",
    "amount": 10
  },
  "5": {
    "pick": "日本",
    "amount": 20
  }
}
```

---

### 4.4 遊戲相關

#### POST /api/game/kick
射門遊戲

**Request Body:**
```json
{
  "player_id": "12345678",
  "direction": "left"
}
```

**Response (200) - 成功:**
```json
{
  "success": true,
  "result": "goal",
  "player_direction": "left",
  "keeper_direction": "right",
  "coins": 101,
  "remaining_kicks": 2
}
```

**Response (200) - 失敗:**
```json
{
  "success": true,
  "result": "save",
  "player_direction": "left",
  "keeper_direction": "left",
  "coins": 100,
  "remaining_kicks": 2
}
```

**Response (400) - 次數用完:**
```json
{
  "error": "今日次數已用完"
}
```

---

#### POST /api/game/daily-login
每日簽到領取金幣

**Request Body:**
```json
{
  "player_id": "12345678"
}
```

**Response (200):**
```json
{
  "success": true,
  "coins": 101
}
```

**Response (400) - 已領取:**
```json
{
  "error": "今日已領取"
}
```

---

#### GET /api/game/daily-login-status/{player_id}
檢查今日是否已簽到

**Response (200):**
```json
{
  "claimed": false
}
```

---

### 4.5 排行榜相關

#### GET /api/leaderboard
獲取排行榜（前100名）

**Response (200):**
```json
[
  {
    "player_id": "12345678",
    "wins": 15,
    "total_bets": 20
  }
]
```

---

### 4.6 獎品相關

#### GET /api/rewards
獲取所有可兌換獎品

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "100萬遊戲金幣",
    "cost": 1,
    "image": "",
    "stock": -1
  }
]
```

---

#### POST /api/rewards/claim
兌換獎品

**Request Body:**
```json
{
  "player_id": "12345678",
  "reward_id": 1
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "兌換成功"
}
```

**Response (400) - 錯誤:**
```json
{
  "error": "金幣不足"
}
// 或
{
  "error": "獎品已兌換完畢"
}
```

---

### 4.7 管理員相關

#### POST /api/admin/match/{match_id}/result
更新比賽結果（觸發結算）

**Request Body:**
```json
{
  "score_a": 2,
  "score_b": 1,
  "winner": "韓國"
}
```

**Response (200):**
```json
{
  "success": true,
  "settled_bets": 156
}
```

---


## 5. 前端架構

### 5.1 檔案結構

```
d:\世足網站\
├── index.html          # 主頁面
├── app.js              # 主要邏輯
├── styles.css          # 樣式表
├── i18n.js             # 多語言系統
├── server.py           # Flask 後端
├── goalbet.db          # SQLite 資料庫
├── assets/             # 靜態資源
│   └── (圖片、字體等)
└── README.md           # 專案說明
```

### 5.2 前端模組說明

#### 5.2.1 index.html
- **結構**: 單頁應用（SPA）
- **頁籤系統**: 7 個主要頁籤
  - 賽程 (matches)
  - 戰績 (results)
  - 我的預測 (mybets)
  - 射門遊戲 (game)
  - 兌換獎品 (rewards)
  - 排行榜 (leaderboard)
  - 活動說明 (about)

#### 5.2.2 app.js
**主要功能模組:**

1. **登入系統**
   - 3 步驟登入流程
   - localStorage 自動登入
   - 密碼驗證

2. **比賽顯示**
   - 日期選擇器（動態生成）
   - 篩選器（全部/未開始/已結束）
   - 小組篩選
   - 比賽卡片渲染

3. **預測系統**
   - 押注金額輸入
   - 確認對話框
   - 已押注徽章顯示

4. **射門遊戲**
   - 方向選擇（左/中/右）
   - 動畫效果
   - 結果顯示

5. **戰績系統**
   - 小組賽積分榜
   - 淘汰賽對陣圖（SVG）

6. **多語言切換**
   - 語言選擇器
   - 動態內容重新渲染
   - localStorage 儲存偏好

#### 5.2.3 styles.css
**設計系統:**

- **CSS Variables**: 統一色彩管理
- **響應式設計**: 手機/平板/桌面自適應
- **動畫效果**: 懸停、過渡、載入動畫
- **卡片系統**: 統一的卡片樣式
- **按鈕系統**: 主要/次要/危險按鈕

**主要色彩:**
```css
--primary: #1a1a2e;      /* 深藍色 */
--accent: #e94560;       /* 紅色 */
--gold: #f5a623;         /* 金色 */
--green: #27ae60;        /* 綠色 */
--red: #e74c3c;          /* 紅色 */
```

#### 5.2.4 i18n.js
**多語言系統:**

- **支援語言**: zh-TW, en, ja
- **翻譯函數**: 
  - `t(key)` - 一般文字翻譯
  - `tTeam(teamName)` - 國家名稱翻譯
- **自動更新**: 語言切換時觸發 `languageChanged` 事件
- **儲存偏好**: localStorage

### 5.3 前端開發規範

#### 5.3.1 命名規範
- **變數**: camelCase (例: `currentUser`, `matchData`)
- **函數**: camelCase (例: `loadMatches()`, `renderBets()`)
- **CSS 類別**: kebab-case (例: `.match-card`, `.btn-primary`)
- **常數**: UPPER_SNAKE_CASE (例: `API_URL`, `MAX_BETS`)

#### 5.3.2 程式碼風格
- 使用 ES6+ 語法（箭頭函數、解構、模板字串）
- async/await 處理非同步
- try-catch 錯誤處理
- 適當的註解說明

#### 5.3.3 效能優化
- 避免重複的 DOM 查詢（快取元素）
- 使用事件委派
- 圖片懶載入
- 最小化重繪/重排

---

## 6. 活動流程

### 6.1 玩家旅程地圖

```
┌─────────────┐
│  訪問網站    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  瀏覽賽程    │ ◄─────┐
└──────┬──────┘        │
       │               │
       ▼               │
┌─────────────┐        │
│  點擊登入    │        │
└──────┬──────┘        │
       │               │
       ▼               │
┌─────────────┐        │
│ 輸入玩家ID   │        │
└──────┬──────┘        │
       │               │
       ├─ 首次登入 ────►│
       │   設定密碼     │
       │               │
       └─ 已有帳號 ────►│
           輸入密碼     │
       │               │
       ▼               │
┌─────────────┐        │
│  登入成功    │        │
└──────┬──────┘        │
       │               │
       ├───────────────┘
       │
       ├──► 每日簽到領金幣
       │
       ├──► 玩射門遊戲（每日3次）
       │
       ├──► 預測比賽（押注金幣）
       │
       ├──► 查看我的預測
       │
       ├──► 查看排行榜
       │
       └──► 兌換獎品
```

### 6.2 活動時間軸

```
活動開始
    │
    ├─ 小組賽階段（48場）
    │   ├─ 玩家可預測所有小組賽
    │   ├─ 每日簽到領金幣
    │   └─ 每日玩射門遊戲
    │
    ├─ 淘汰賽階段
    │   ├─ 32強（16場）
    │   ├─ 16強（8場）
    │   ├─ 8強（4場）
    │   ├─ 準決賽（2場）
    │   └─ 決賽（1場）
    │
    └─ 活動結束
        └─ 統一結算剩餘金幣
```

### 6.3 金幣經濟系統

#### 6.3.1 金幣來源
| 來源 | 數量 | 頻率 | 說明 |
|------|------|------|------|
| 每日簽到 | +1 | 每日1次 | 登入即可領取 |
| 射門遊戲 | +1 | 每日最多3次 | 成功射門得分 |
| 預測正確 | +押注金額 | 不限 | 1賠1賠率 |

#### 6.3.2 金幣消耗
| 用途 | 數量 | 說明 |
|------|------|------|
| 預測押注 | 最低1枚 | 預測錯誤扣除 |
| 兌換獎品 | 依獎品而定 | 1枚 = 100萬遊戲幣 |

#### 6.3.3 金幣平衡設計
- **每日最多獲得**: 4 枚（簽到1 + 遊戲3）
- **活動期間**: 約60天
- **理論最大值**: 240 枚（不含預測獎勵）
- **預測獎勵**: 無上限（取決於預測準確率）

---

## 7. 部署說明

### 7.1 環境需求

#### 7.1.1 伺服器需求
- **作業系統**: Windows/Linux/macOS
- **Python**: 3.7+
- **記憶體**: 最低 512MB
- **硬碟**: 最低 1GB
- **網路**: 支援 HTTP/HTTPS

#### 7.1.2 Python 套件
```bash
pip install flask
pip install flask-cors  # 如需跨域支援
```

### 7.2 部署步驟

#### 7.2.1 本地開發環境
```bash
# 1. 啟動 Flask 伺服器
python server.py

# 2. 開啟瀏覽器
http://localhost:5000
```

#### 7.2.2 生產環境部署
```bash
# 1. 使用 Gunicorn (Linux)
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 server:app

# 2. 使用 Waitress (Windows)
pip install waitress
waitress-serve --port=5000 server:app

# 3. 使用 Nginx 反向代理
# 設定 Nginx 將請求轉發到 Flask
```

### 7.3 資料庫初始化

```bash
# 執行資料庫初始化腳本
python -c "from server import init_db; init_db()"

# 或使用 SQLite CLI
sqlite3 goalbet.db < schema.sql
```

### 7.4 設定檔案

#### 7.4.1 server.py 設定
```python
# 開發環境
DEBUG = True
HOST = '0.0.0.0'
PORT = 5000

# 生產環境
DEBUG = False
HOST = '0.0.0.0'
PORT = 80
```

### 7.5 監控與維護

#### 7.5.1 日誌記錄
- Flask 預設日誌
- 自訂日誌檔案
- 錯誤追蹤

#### 7.5.2 備份策略
- **資料庫備份**: 每日自動備份 goalbet.db
- **程式碼備份**: Git 版本控制
- **靜態資源備份**: 定期備份 assets/

#### 7.5.3 效能監控
- 伺服器 CPU/記憶體使用率
- API 回應時間
- 資料庫查詢效能
- 同時在線人數

---

## 8. 測試規範

### 8.1 單元測試

#### 8.1.1 後端測試
```python
# 測試登入功能
def test_login():
    response = client.post('/api/login', json={
        'player_id': '12345678',
        'password': 'test123'
    })
    assert response.status_code == 200
    assert response.json['success'] == True

# 測試預測功能
def test_create_bet():
    response = client.post('/api/bets', json={
        'player_id': '12345678',
        'match_id': 1,
        'pick': '韓國',
        'amount': 10
    })
    assert response.status_code == 200
```

#### 8.1.2 前端測試
- 手動測試各功能模組
- 瀏覽器相容性測試（Chrome, Firefox, Safari, Edge）
- 響應式設計測試（手機、平板、桌面）

### 8.2 整合測試

#### 8.2.1 完整流程測試
1. 註冊/登入
2. 每日簽到
3. 玩射門遊戲
4. 預測比賽
5. 查看預測記錄
6. 兌換獎品

#### 8.2.2 壓力測試
- 模擬 100+ 同時在線用戶
- 測試資料庫查詢效能
- 測試 API 回應時間

---

## 9. 常見問題 (FAQ)

### 9.1 開發相關

**Q: 如何新增比賽資料？**
A: 使用管理員介面或直接操作資料庫：
```sql
INSERT INTO matches (team_a, team_b, flag_a, flag_b, group_name, match_time)
VALUES ('韓國', '捷克', '🇰🇷', '🇨🇿', 'A組', '2026-06-12 18:00:00');
```

**Q: 如何重置玩家密碼？**
A: 直接更新資料庫：
```sql
UPDATE players SET password = NULL WHERE player_id = '12345678';
```

**Q: 如何封禁玩家？**
A: 設定 is_active = 0：
```sql
UPDATE players SET is_active = 0 WHERE player_id = '12345678';
```

### 9.2 部署相關

**Q: 如何更改伺服器埠號？**
A: 修改 server.py 中的 PORT 變數

**Q: 如何啟用 HTTPS？**
A: 使用 Nginx 反向代理並設定 SSL 憑證

**Q: 資料庫檔案在哪裡？**
A: goalbet.db 在專案根目錄

---

## 10. 版本歷史

| 版本 | 日期 | 更新內容 |
|------|------|----------|
| 1.0 | 2026-05-13 | 初始版本，完整功能實作 |

---

## 11. 聯絡資訊

**技術支援**: [請填寫]  
**專案負責人**: [請填寫]  
**緊急聯絡**: [請填寫]

---

**文件結束**
