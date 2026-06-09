# GoalBet 多語言實作總結

## 實作完成項目

### 1. 國家名稱翻譯系統

#### 新增功能
- **`teamTranslations` 對照表**：包含 50 個國家的中英日翻譯
- **`tTeam()` 函數**：專門用於翻譯國家名稱的全域函數

#### 支援的國家（50 個）
台灣、日本、韓國、中國、澳洲、紐西蘭、沙烏地阿拉伯、伊朗、伊拉克、約旦、卡達、烏茲別克、巴西、阿根廷、烏拉圭、哥倫比亞、厄瓜多、巴拉圭、德國、法國、西班牙、英格蘭、蘇格蘭、荷蘭、比利時、葡萄牙、瑞士、瑞典、挪威、奧地利、捷克、克羅埃西亞、波士尼亞、土耳其、美國、加拿大、墨西哥、巴拿馬、海地、埃及、摩洛哥、突尼西亞、阿爾及利亞、塞內加爾、迦納、象牙海岸、南非、剛果民主、乘德角、乘拉索

### 2. 日期選擇器翻譯

#### 新增翻譯鍵
- `date.all` - "全部" / "All" / "全部"
- `date.allLabel` - "ALL"
- `date.weekPrefix` - "週" (中文) / "" (英日)
- `date.weekdays` - 星期名稱陣列

#### 更新的函數
- `buildDatePicker()` - 使用 `t()` 函數動態生成日期標籤

### 3. 已更新的顯示區域

#### 賽程頁面（Matches Tab）
- ✅ 比賽卡片中的國家名稱
- ✅ 押注按鈕文字（"韓國勝" → "South Korea Win" / "韓国勝"）
- ✅ 日期選擇器標籤
- ✅ 已押注徽章顯示

#### 我的預測（My Bets Tab）
- ✅ 預測記錄中的國家名稱
- ✅ 預測文字（"預測：韓國勝"）

#### 戰績頁面（Results Tab）
- ✅ 小組賽積分榜中的國家名稱
- ✅ 比賽結果列表中的國家名稱
- ✅ 淘汰賽對陣圖中的國家名稱

### 4. 語言切換機制

#### 自動重新渲染
當切換語言時，以下內容會自動更新：
1. 日期選擇器重建
2. 比賽卡片重新渲染
3. 我的預測記錄重新載入
4. 戰績頁面重新載入
5. 淘汰賽對陣圖重新渲染

## 技術實作細節

### i18n.js 新增內容

```javascript
// 國家名稱翻譯對照表
const teamTranslations = {
    'zh-TW': {},  // 繁體中文使用原名稱
    'en': { '台灣': 'Taiwan', '日本': 'Japan', ... },
    'ja': { '台灣': '台湾', '日本': '日本', ... }
};

// 翻譯國家名稱的函數
window.tTeam = function(teamName) {
    if (!teamName) return teamName;
    if (currentLang === 'zh-TW') return teamName;
    return teamTranslations[currentLang]?.[teamName] || teamName;
};
```

### app.js 更新內容

所有顯示國家名稱的地方都改用 `tTeam()` 函數：

```javascript
// 比賽卡片
<span class="team-name">${tTeam(match.team_a)}</span>

// 押注按鈕
<span class="odds-team">${tTeam(match.team_a)} ${t('match.win')}</span>

// 預測記錄
${t('mybets.prediction').replace('{pick}', tTeam(bet.pick))}

// 積分榜
<td><strong>${tTeam(s.team)}</strong></td>

// 對陣圖
teamA = `${matchData.flag_a || ''} ${tTeam(matchData.team_a)}`;
```

## 測試方式

1. 開啟 http://localhost:5000
2. 點擊右上角的語言切換按鈕（中 / EN / 日）
3. 檢查以下項目：
   - ✅ 日期選擇器的「週一」變成「Mon」或「月」
   - ✅ 比賽卡片中的「韓國」變成「South Korea」或「韓国」
   - ✅ 押注按鈕的「韓國勝」變成「South Korea Win」或「韓国勝」
   - ✅ 我的預測中的國家名稱正確翻譯
   - ✅ 戰績頁面的國家名稱正確翻譯
   - ✅ 淘汰賽對陣圖的國家名稱正確翻譯

## 優點

1. **不需修改資料庫**：資料庫保持繁體中文，翻譯在前端進行
2. **易於維護**：所有翻譯集中在 `i18n.js` 一個檔案
3. **效能良好**：翻譯在記憶體中進行，無需額外 API 請求
4. **可擴展**：未來可輕鬆新增更多語言
5. **即時切換**：語言切換後所有內容立即更新

## 檔案清單

- ✅ `i18n.js` - 新增 `teamTranslations` 和 `tTeam()` 函數
- ✅ `app.js` - 更新所有顯示國家名稱的地方使用 `tTeam()`
- ✅ `index.html` - 無需修改（已有 data-i18n 屬性）

## 完成狀態

🎉 **多語言系統已完全實作完成！**

所有使用者介面文字（包括靜態文字、動態生成內容、國家名稱）都支援中文、英文、日文三種語言的即時切換。
