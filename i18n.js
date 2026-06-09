// ===== GoalBet i18n (Internationalization) =====

// Country/Team name translations
const teamTranslations = {
    'zh-TW': {
        // 繁體中文是預設值，直接返回原名稱
    },
    'en': {
        '台灣': 'Taiwan',
        '日本': 'Japan',
        '韓國': 'South Korea',
        '中國': 'China',
        '澳洲': 'Australia',
        '紐西蘭': 'New Zealand',
        '沙烏地阿拉伯': 'Saudi Arabia',
        '伊朗': 'Iran',
        '伊拉克': 'Iraq',
        '約旦': 'Jordan',
        '卡達': 'Qatar',
        '烏茲別克': 'Uzbekistan',
        '巴西': 'Brazil',
        '阿根廷': 'Argentina',
        '烏拉圭': 'Uruguay',
        '哥倫比亞': 'Colombia',
        '厄瓜多': 'Ecuador',
        '巴拉圭': 'Paraguay',
        '德國': 'Germany',
        '法國': 'France',
        '西班牙': 'Spain',
        '英格蘭': 'England',
        '蘇格蘭': 'Scotland',
        '荷蘭': 'Netherlands',
        '比利時': 'Belgium',
        '葡萄牙': 'Portugal',
        '瑞士': 'Switzerland',
        '瑞典': 'Sweden',
        '挪威': 'Norway',
        '奧地利': 'Austria',
        '捷克': 'Czech Republic',
        '克羅埃西亞': 'Croatia',
        '波士尼亞': 'Bosnia',
        '土耳其': 'Turkey',
        '美國': 'United States',
        '加拿大': 'Canada',
        '墨西哥': 'Mexico',
        '巴拿馬': 'Panama',
        '海地': 'Haiti',
        '埃及': 'Egypt',
        '摩洛哥': 'Morocco',
        '突尼西亞': 'Tunisia',
        '阿爾及利亞': 'Algeria',
        '塞內加爾': 'Senegal',
        '迦納': 'Ghana',
        '象牙海岸': 'Ivory Coast',
        '乘牙海岸': 'Ivory Coast',
        '南非': 'South Africa',
        '剛果民主': 'DR Congo',
        '乘德角': 'Cape Verde',
        '乘拉索': 'Burkina Faso'
    },
    'ja': {
        '台灣': '台湾',
        '日本': '日本',
        '韓國': '韓国',
        '中國': '中国',
        '澳洲': 'オーストラリア',
        '紐西蘭': 'ニュージーランド',
        '沙烏地阿拉伯': 'サウジアラビア',
        '伊朗': 'イラン',
        '伊拉克': 'イラク',
        '約旦': 'ヨルダン',
        '卡達': 'カタール',
        '烏茲別克': 'ウズベキスタン',
        '巴西': 'ブラジル',
        '阿根廷': 'アルゼンチン',
        '烏拉圭': 'ウルグアイ',
        '哥倫比亞': 'コロンビア',
        '厄瓜多': 'エクアドル',
        '巴拉圭': 'パラグアイ',
        '德國': 'ドイツ',
        '法國': 'フランス',
        '西班牙': 'スペイン',
        '英格蘭': 'イングランド',
        '蘇格蘭': 'スコットランド',
        '荷蘭': 'オランダ',
        '比利時': 'ベルギー',
        '葡萄牙': 'ポルトガル',
        '瑞士': 'スイス',
        '瑞典': 'スウェーデン',
        '挪威': 'ノルウェー',
        '奧地利': 'オーストリア',
        '捷克': 'チェコ',
        '克羅埃西亞': 'クロアチア',
        '波士尼亞': 'ボスニア',
        '土耳其': 'トルコ',
        '美國': 'アメリカ',
        '加拿大': 'カナダ',
        '墨西哥': 'メキシコ',
        '巴拿馬': 'パナマ',
        '海地': 'ハイチ',
        '埃及': 'エジプト',
        '摩洛哥': 'モロッコ',
        '突尼西亞': 'チュニジア',
        '阿爾及利亞': 'アルジェリア',
        '塞內加爾': 'セネガル',
        '迦納': 'ガーナ',
        '象牙海岸': 'コートジボワール',
        '乘牙海岸': 'コートジボワール',
        '南非': '南アフリカ',
        '剛果民主': 'コンゴ民主共和国',
        '乘德角': 'カーボベルデ',
        '乘拉索': 'ブルキナファソ'
    }
};

const translations = {
    'zh-TW': {
        // Header
        'nav.matches': '賽程',
        'nav.results': '📊 戰績',
        'nav.mybets': '我的預測',
        'nav.game': '⚽ 射門遊戲',
        'nav.rewards': '🎁 兌換獎品',
        'nav.leaderboard': '排行榜',
        'nav.about': '📖 活動說明',
        'btn.login': '登入',
        'btn.logout': '登出',
        
        // Hero
        'hero.title': '2026 FIFA 世界盃',
        'hero.subtitle': '預測每場勝負，證明你的足球眼光',
        'hero.teams': '參賽隊伍',
        'hero.matches': '總場次',
        'hero.hosts': '主辦國',
        'hero.dailyLogin': '每日簽到',
        'hero.dailyReward': '領取金幣',
        
        // Login Modal
        'login.title': '登入 GoalBet',
        'login.subtitle': '輸入你的玩家 ID',
        'login.playerId': '玩家 ID（8~9 碼純數字）',
        'login.playerIdPlaceholder': '請輸入 8~9 碼數字 ID',
        'login.password': '密碼',
        'login.passwordPlaceholder': '輸入密碼',
        'login.setupPassword': '設定密碼',
        'login.setupPasswordPlaceholder': '至少 4 個字元',
        'login.confirmPassword': '確認密碼',
        'login.confirmPasswordPlaceholder': '再次輸入密碼',
        'login.notice': '遊戲 ID 一經輸入，如果輸入錯誤，玩家須自行承擔，官方恕不賠償',
        'login.setupNotice': '首次登入，請設定您的密碼以保護帳號安全',
        'login.nextBtn': '下一步',
        'login.enterBtn': '進入賽場',
        'login.setupBtn': '設定密碼並登入',
        'login.changeId': '更換',
        'login.forgotPassword': '忘記密碼？請聯繫客服',
        
        // Filter
        'filter.all': '全部賽程',
        'filter.upcoming': '未開始',
        'filter.finished': '已結束',
        'filter.allGroups': '所有小組',
        
        // Date picker
        'date.all': '全部',
        'date.allLabel': 'ALL',
        'date.weekPrefix': '週',
        'date.weekdays': ['日', '一', '二', '三', '四', '五', '六'],
        
        // Match Card
        'match.vs': 'VS',
        'match.win': '勝',
        'match.betCount': '人已預測',
        'match.myBet': '已押',
        'match.coins': '幣',
        
        // Game
        'game.title': '⚽ 財神守門挑戰',
        'game.desc': '挑戰財神爺！射門騙過他就能獲得足球金幣！',
        'game.coins': '足球金幣',
        'game.remaining': '今日剩餘',
        'game.dailyLogin': '🎁 每日簽到領金幣',
        'game.claimed': '✅ 今日已領取',
        'game.left': '左',
        'game.center': '中',
        'game.right': '右',
        'game.kickLeft': '左邊射門',
        'game.kickCenter': '中路射門',
        'game.kickRight': '右邊射門',
        'game.rulesTitle': '🏟️ 遊戲規則',
        'game.rule1': '選擇射門方向（左、中、右）',
        'game.rule2': '如果財神爺撲向不同方向，你就得分！',
        'game.rule3': '得分可獲得 5~20 枚金幣',
        'game.rule4': '預測比賽正確也能獲得 10 枚金幣',
        'game.rule5': '每日限玩 3 次，次日刷新',
        'game.rule6': '蒐集金幣可兌換獎品',
        'game.scored': '得分',
        'game.keeperDived': '財神爺撲向',
        'game.youShot': '你射向',
        'game.earned': '獲得',
        'game.saved': '被財神爺擋下了',
        'game.bothChose': '他和你都選了',
        'game.tryAgain': '下次再試',
        'game.connectionError': '遊戲連線失敗',
        
        // Results
        'results.groupStage': '小組賽戰績',
        'results.knockout': '淘汰賽',
        'results.bracketTitle': '🏆 淘汰賽對陣圖',
        'results.bracketHint': '← 左右滑動查看完整對陣 →',
        
        // My Bets
        'mybets.title': '我的預測紀錄',
        'mybets.loginPrompt': '登入後查看你的預測紀錄',
        
        // Leaderboard
        'leaderboard.title': '🏆 預測達人排行榜',
        
        // Rewards
        'rewards.title': '🎁 獎品兌換',
        'rewards.claim': '兌換',
        
        // Footer
        'footer.download': '下載 GoalBet App',
        'footer.follow': '關注我們',
        'footer.about': '關於我們',
        'footer.terms': '使用條款',
        'footer.privacy': '隱私政策',
        'footer.faq': '常見問題',
        'footer.contact': '聯繫客服',
        'footer.copyright': '僅供娛樂用途',
        
        // Floating Widget
        'widget.joinFans': '加入官方粉絲團',
        'widget.download': '立即下載',
        'widget.follow': '關注我們',
        'widget.top': 'TOP',
        
        // Bottom Strip
        'strip.message': '尚未下載？立即下載遊戲獲得',
        'strip.betCoins': '押注金',
        'strip.winPrizes': '，開始預測贏大獎！',
        
        // About Page
        'about.title': '📖 2026 FIFA 世界盃預測活動說明',
        'about.intro.title': '🎯 活動簡介',
        'about.intro.desc1': '歡迎參加 2026 FIFA 世界盃預測活動！預測每場比賽的勝負，累積足球金幣，兌換豐富獎品！',
        'about.intro.desc2': '本活動結合預測競猜與趣味小遊戲，讓您在觀賞世界盃的同時，享受預測的樂趣並有機會贏取大獎！',
        'about.structure.title': '🏗️ 網站架構',
        'about.structure.matches': '賽程',
        'about.structure.matchesDesc': '查看所有比賽賽程，選擇您看好的隊伍進行預測押注',
        'about.structure.results': '戰績',
        'about.structure.resultsDesc': '查看小組賽積分榜與淘汰賽對陣圖，掌握賽事進度',
        'about.structure.mybets': '我的預測',
        'about.structure.mybetsDesc': '查看您的預測記錄與結果，追蹤預測準確率',
        'about.structure.game': '射門遊戲',
        'about.structure.gameDesc': '每日挑戰財神守門員，射門得分賺取足球金幣',
        'about.structure.rewards': '兌換獎品',
        'about.structure.rewardsDesc': '使用累積的足球金幣兌換豐富獎品',
        'about.structure.leaderboard': '排行榜',
        'about.structure.leaderboardDesc': '查看預測達人排行，與其他玩家一較高下',
        'about.rules.title': '📋 活動辦法',
        'about.intro.title': '🎮 活動說明',
        'about.rules.register.title': '註冊登入',
        'about.rules.register.desc': '使用您在遊戲中的遊戲數字 ID（8-9 碼），輸入後需要設定該活動網站的密碼。',
        'about.rules.predict.title': '預測比賽',
        'about.rules.predict.desc': '在比賽開始前，選擇您認為會獲勝的隊伍，並押注足球金幣（最低 1 枚）。',
        'about.rules.odds.title': '賠率規則',
        'about.rules.odds.desc': '預測正確：1 賠 1（押 10 贏 10，拿回 20）<br>預測錯誤：扣除押注金幣<br>和局：退還押注金幣',
        'about.rules.coins.title': '獲得銀幣與金幣',
        'about.rules.coins.desc': '• 每日簽到：首頁點擊「每日簽到」按鈕領取 1 枚銀幣<br>• 射門遊戲：每日 3 次機會，每次成功獲得 5-20 枚銀幣<br>• 預測正確：1 銀幣贏取 1 金幣（銀幣當日有效，金幣可累積）',
        'about.rules.exchange.title': '兌換獎品',
        'about.rules.exchange.desc': '累積足球金幣後，可至「兌換獎品」頁面選擇喜歡的獎品進行兌換。1 足球金幣 = 遊戲內 100 萬遊戲金幣。',
        'about.rules.settlement.title': '活動結算',
        'about.rules.settlement.desc': '活動於世界盃決賽結束後統一結算，剩餘金幣將自動轉換為遊戲內貨幣。',
        'about.gameGuide.title': '⚽ 射門遊戲玩法',
        'about.gameGuide.step': '步驟',
        'about.gameGuide.step1': '選擇射門方向（左、中、右）',
        'about.gameGuide.step2': '財神守門員會隨機撲向一個方向',
        'about.gameGuide.step3': '如果方向不同，射門成功！獲得 1 足球金幣',
        'about.gameGuide.note': '每日限玩 3 次，次日 00:00 重置',
        'about.notice.title': '⚠️ 注意事項',
        'about.notice.item1': '玩家 ID 一經輸入無法更改，請務必確認正確',
        'about.notice.item2': '每場比賽僅能預測一次，送出後無法修改',
        'about.notice.item3': '比賽開始後將無法進行預測',
        'about.notice.item4': '足球金幣不可轉讓或交易',
        'about.notice.item5': '活動最終解釋權歸主辦單位所有',
        'about.notice.item6': '本活動僅供娛樂用途，請理性參與',
        'about.contact.title': '💬 需要協助？',
        'about.contact.desc': '如有任何問題或需要協助，請聯繫我們的客服團隊：',
        'about.contact.messenger': 'Facebook 客服',
        'about.contact.email': 'Email 客服',
        
        // Toast messages
        'toast.welcome': '歡迎回來',
        'toast.logout': '已登出',
        'toast.loginRequired': '請先登入',
        'toast.betSuccess': '預測成功',
        'toast.betFailed': '預測失敗',
        'toast.claimSuccess': '領取成功',
        'toast.alreadyClaimed': '今日已領取',
        
        // Common
        'common.loading': '載入中...',
        'common.noData': '尚無資料',
        'common.confirm': '確認',
        'common.cancel': '取消',
        
        // Match status
        'status.upcoming': '即將開始',
        'status.finished': '已結束',
        
        // Bet related
        'bet.minAmount': '最低押注 1 足球金幣',
        'bet.confirmTitle': '確認押注？',
        'bet.odds': '預測正確 1 賠 1',
        'bet.winExample': '押 {amount} 贏 {amount}，拿回 {total}',
        'bet.loseWarning': '預測錯誤則扣除押注金幣',
        'bet.enterAmount': '請輸入押注足球金幣數量（最低 1）：',
        'bet.selectTeam': '押注 {team} 勝',
        
        // My Bets
        'mybets.noBets': '還沒有預測紀錄，快去選一場比賽吧！',
        'mybets.prediction': '預測：{pick} 勝',
        'mybets.correct': '預測正確 🎉',
        'mybets.wrong': '預測錯誤',
        'mybets.draw': '和局退還',
        'mybets.pending': '等待結果',
        
        // Leaderboard
        'leaderboard.noData': '還沒有排行資料',
        'leaderboard.rank': '排名',
        'leaderboard.correct': '{wins}/{total} 正確',
        
        // Results
        'results.noData': '尚無賽程資料',
        'results.notPlayed': '未賽',
        'results.draw': '和',
        'results.rank': '排名',
        'results.team': '隊伍',
        'results.played': '賽',
        'results.win': '勝',
        'results.drawShort': '和',
        'results.lose': '負',
        'results.points': '積分',
        
        // Game messages
        'game.limitReached': '今日次數已用完',
        'game.connectionError': '遊戲連線失敗',
        'game.goal': '⚽ GOAL!',
        'game.save': '🧤 SAVE!',
        'game.scored': '🎉 得分！財神爺撲向{keeper}，你射向{player}！獲得 1 足球金幣！',
        'game.missed': '😢 被財神爺擋下了！下次再試！',
        'game.dirLeft': '左邊',
        'game.dirCenter': '中間',
        'game.dirRight': '右邊',
        
        // Rewards
        'rewards.confirmClaim': '確定要兌換「{name}」嗎？',
        'rewards.claimSuccess': '🎉 兌換成功！獲得「{name}」',
        'rewards.claimFailed': '兌換失敗',
        
        // Validation
        'validation.enterPlayerId': '請輸入玩家 ID',
        'validation.invalidFormat': '玩家 ID 必須為 8~9 碼純數字',
        'validation.onlyNumbers': '⚠ 只能輸入數字',
        'validation.needMore': '還需要 {count} 碼',
        'validation.tooLong': '⚠ 最多 9 碼',
        'validation.formatCorrect': '✓ 格式正確',
        'validation.enterPassword': '請輸入密碼',
        'validation.passwordLength': '密碼至少需要 4 個字元',
        'validation.passwordMismatch': '兩次密碼不一致',
        'validation.wrongPassword': '密碼錯誤',
        'validation.loginFailed': '登入失敗',
        'validation.serverError': '伺服器連線失敗',
    },
    
    'en': {
        // Header
        'nav.matches': 'Matches',
        'nav.results': '📊 Results',
        'nav.mybets': 'My Bets',
        'nav.game': '⚽ Kick Game',
        'nav.rewards': '🎁 Rewards',
        'nav.leaderboard': 'Leaderboard',
        'nav.about': '📖 About',
        'btn.login': 'Login',
        'btn.logout': 'Logout',
        
        // Hero
        'hero.title': '2026 FIFA World Cup',
        'hero.subtitle': 'Predict match results and prove your football insight',
        'hero.teams': 'Teams',
        'hero.matches': 'Matches',
        'hero.hosts': 'Host Nations',
        'hero.dailyLogin': 'Daily Check-in',
        'hero.dailyReward': 'Claim Coins',
        
        // Login Modal
        'login.title': 'Login to GoalBet',
        'login.subtitle': 'Enter your Player ID',
        'login.playerId': 'Player ID (8-9 digits)',
        'login.playerIdPlaceholder': 'Enter 8-9 digit ID',
        'login.password': 'Password',
        'login.passwordPlaceholder': 'Enter password',
        'login.setupPassword': 'Set Password',
        'login.setupPasswordPlaceholder': 'At least 4 characters',
        'login.confirmPassword': 'Confirm Password',
        'login.confirmPasswordPlaceholder': 'Re-enter password',
        'login.notice': 'Once entered, incorrect Player ID cannot be changed. Players are responsible for any errors.',
        'login.setupNotice': 'First time login. Please set a password to secure your account.',
        'login.nextBtn': 'Next',
        'login.enterBtn': 'Enter',
        'login.setupBtn': 'Set Password & Login',
        'login.changeId': 'Change',
        'login.forgotPassword': 'Forgot password? Contact support',
        
        // Filter
        'filter.all': 'All Matches',
        'filter.upcoming': 'Upcoming',
        'filter.finished': 'Finished',
        'filter.allGroups': 'All Groups',
        
        // Date picker
        'date.all': 'All',
        'date.allLabel': 'ALL',
        'date.weekPrefix': '',
        'date.weekdays': ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        
        // Match Card
        'match.vs': 'VS',
        'match.win': 'Win',
        'match.betCount': 'predictions',
        'match.myBet': 'Bet',
        'match.coins': 'coins',
        
        // Game
        'game.title': '⚽ Keeper Challenge',
        'game.desc': 'Challenge the Fortune Keeper! Score past him to win coins!',
        'game.coins': 'Football Coins',
        'game.remaining': 'Remaining Today',
        'game.dailyLogin': '🎁 Daily Login Bonus',
        'game.claimed': '✅ Claimed Today',
        'game.left': 'Left',
        'game.center': 'Center',
        'game.right': 'Right',
        'game.kickLeft': 'Shoot Left',
        'game.kickCenter': 'Shoot Center',
        'game.kickRight': 'Shoot Right',
        'game.rulesTitle': '🏟️ Game Rules',
        'game.rule1': 'Choose your shooting direction (left, center, right)',
        'game.rule2': 'If the keeper dives a different way, you score!',
        'game.rule3': 'Scoring earns you 5~20 coins',
        'game.rule4': 'Correct match predictions also earn 10 coins',
        'game.rule5': 'Limited to 3 attempts per day',
        'game.rule6': 'Collect coins to redeem rewards',
        'game.scored': 'Scored',
        'game.keeperDived': 'Keeper dove',
        'game.youShot': 'You shot',
        'game.earned': 'Earned',
        'game.saved': 'Saved by the keeper',
        'game.bothChose': 'Both chose',
        'game.tryAgain': 'Try again',
        'game.connectionError': 'Connection error',
        
        // Results
        'results.groupStage': 'Group Stage',
        'results.knockout': 'Knockout',
        'results.bracketTitle': '🏆 Knockout Bracket',
        'results.bracketHint': '← Scroll to view full bracket →',
        
        // My Bets
        'mybets.title': 'My Predictions',
        'mybets.loginPrompt': 'Login to view your predictions',
        
        // Leaderboard
        'leaderboard.title': '🏆 Top Predictors',
        
        // Rewards
        'rewards.title': '🎁 Redeem Rewards',
        'rewards.claim': 'Claim',
        
        // Footer
        'footer.download': 'Download GoalBet App',
        'footer.follow': 'Follow Us',
        'footer.about': 'About Us',
        'footer.terms': 'Terms of Service',
        'footer.privacy': 'Privacy Policy',
        'footer.faq': 'FAQ',
        'footer.contact': 'Contact Support',
        'footer.copyright': 'For entertainment purposes only',
        
        // Floating Widget
        'widget.joinFans': 'Join Our Community',
        'widget.download': 'Download Now',
        'widget.follow': 'Follow Us',
        'widget.top': 'TOP',
        
        // Bottom Strip
        'strip.message': 'Haven\'t downloaded yet? Download now and get',
        'strip.betCoins': 'bet coins',
        'strip.winPrizes': ', start predicting to win prizes!',
        
        // About Page
        'about.title': '📖 2026 FIFA World Cup Prediction Event',
        'about.intro.title': '🎯 Introduction',
        'about.intro.desc1': 'Welcome to the 2026 FIFA World Cup Prediction Event! Predict match results, accumulate football coins, and redeem amazing prizes!',
        'about.intro.desc2': 'This event combines prediction games with fun mini-games, allowing you to enjoy the World Cup while having a chance to win big prizes!',
        'about.structure.title': '🏗️ Site Structure',
        'about.structure.matches': 'Matches',
        'about.structure.matchesDesc': 'View all match schedules and place bets on your favorite teams',
        'about.structure.results': 'Results',
        'about.structure.resultsDesc': 'Check group stage standings and knockout brackets to track tournament progress',
        'about.structure.mybets': 'My Bets',
        'about.structure.mybetsDesc': 'View your prediction history and results, track your accuracy rate',
        'about.structure.game': 'Kick Game',
        'about.structure.gameDesc': 'Daily challenge against the goalkeeper to earn football coins',
        'about.structure.rewards': 'Rewards',
        'about.structure.rewardsDesc': 'Redeem amazing prizes with your accumulated football coins',
        'about.structure.leaderboard': 'Leaderboard',
        'about.structure.leaderboardDesc': 'View top predictors and compete with other players',
        'about.rules.title': '📋 Event Rules',
        'about.intro.title': '🎮 Event Overview',
        'about.rules.register.title': 'Registration',
        'about.rules.register.desc': 'Use your in-game numeric ID (8-9 digits). You will need to set a password for this event website after entering your ID.',
        'about.rules.predict.title': 'Make Predictions',
        'about.rules.predict.desc': 'Before match starts, choose the team you think will win and bet football coins (minimum 1 coin).',
        'about.rules.odds.title': 'Odds Rules',
        'about.rules.odds.desc': 'Correct prediction: 1:1 payout (bet 10, win 10, get back 20)<br>Wrong prediction: Lose bet amount<br>Draw: Bet refunded',
        'about.rules.coins.title': 'Earning Silver & Gold Coins',
        'about.rules.coins.desc': '• Daily Check-in: Click "Daily Check-in" button on homepage to get 1 silver coin<br>• Kick Game: 3 chances daily, earn 5-20 silver coins per success<br>• Correct Prediction: 1 silver coin wins 1 gold coin (silver coins expire daily, gold coins accumulate)',
        'about.rules.exchange.title': 'Redeem Rewards',
        'about.rules.exchange.desc': 'After accumulating football coins, visit the Rewards page to redeem prizes. 1 football coin = 1,000,000 in-game coins.',
        'about.rules.settlement.title': 'Event Settlement',
        'about.rules.settlement.desc': 'Event settles after World Cup final. Remaining coins will be automatically converted to in-game currency.',
        'about.gameGuide.title': '⚽ Kick Game Guide',
        'about.gameGuide.step': 'Step',
        'about.gameGuide.step1': 'Choose kick direction (left, center, right)',
        'about.gameGuide.step2': 'Goalkeeper will randomly dive to one direction',
        'about.gameGuide.step3': 'If directions differ, goal! Earn 1 football coin',
        'about.gameGuide.note': 'Limited to 3 attempts per day, resets at 00:00',
        'about.notice.title': '⚠️ Important Notes',
        'about.notice.item1': 'Player ID cannot be changed once entered, please verify carefully',
        'about.notice.item2': 'Each match can only be predicted once, cannot be modified after submission',
        'about.notice.item3': 'Cannot predict after match starts',
        'about.notice.item4': 'Football coins cannot be transferred or traded',
        'about.notice.item5': 'Final interpretation rights belong to the organizer',
        'about.notice.item6': 'This event is for entertainment purposes only, please participate responsibly',
        'about.contact.title': '💬 Need Help?',
        'about.contact.desc': 'If you have any questions or need assistance, please contact our support team:',
        'about.contact.messenger': 'Facebook Support',
        'about.contact.email': 'Email Support',
        
        // Toast messages
        'toast.welcome': 'Welcome back',
        'toast.logout': 'Logged out',
        'toast.loginRequired': 'Please login first',
        'toast.betSuccess': 'Bet placed successfully',
        'toast.betFailed': 'Bet failed',
        'toast.claimSuccess': 'Claimed successfully',
        'toast.alreadyClaimed': 'Already claimed today',
        
        // Common
        'common.loading': 'Loading...',
        'common.noData': 'No data available',
        'common.confirm': 'Confirm',
        'common.cancel': 'Cancel',
        
        // Match status
        'status.upcoming': 'Upcoming',
        'status.finished': 'Finished',
        
        // Bet related
        'bet.minAmount': 'Minimum bet: 1 football coin',
        'bet.confirmTitle': 'Confirm bet?',
        'bet.odds': 'Correct prediction pays 1:1',
        'bet.winExample': 'Bet {amount}, win {amount}, get back {total}',
        'bet.loseWarning': 'Incorrect prediction loses bet amount',
        'bet.enterAmount': 'Enter bet amount (minimum 1):',
        'bet.selectTeam': 'Bet on {team} to win',
        
        // My Bets
        'mybets.noBets': 'No predictions yet. Pick a match to get started!',
        'mybets.prediction': 'Prediction: {pick} wins',
        'mybets.correct': 'Correct prediction 🎉',
        'mybets.wrong': 'Incorrect prediction',
        'mybets.draw': 'Draw - refunded',
        'mybets.pending': 'Awaiting result',
        
        // Leaderboard
        'leaderboard.noData': 'No leaderboard data yet',
        'leaderboard.rank': 'Rank',
        'leaderboard.correct': '{wins}/{total} correct',
        
        // Results
        'results.noData': 'No match data available',
        'results.notPlayed': 'Not played',
        'results.draw': 'Draw',
        'results.rank': 'Rank',
        'results.team': 'Team',
        'results.played': 'P',
        'results.win': 'W',
        'results.drawShort': 'D',
        'results.lose': 'L',
        'results.points': 'Pts',
        
        // Game messages
        'game.limitReached': 'Daily limit reached',
        'game.connectionError': 'Game connection failed',
        'game.goal': '⚽ GOAL!',
        'game.save': '🧤 SAVE!',
        'game.scored': '🎉 Goal! Keeper dove {keeper}, you shot {player}! Earned 1 football coin!',
        'game.missed': '😢 Saved by the keeper! Try again!',
        'game.dirLeft': 'left',
        'game.dirCenter': 'center',
        'game.dirRight': 'right',
        
        // Rewards
        'rewards.confirmClaim': 'Confirm redeem "{name}"?',
        'rewards.claimSuccess': '🎉 Redeemed successfully! Got "{name}"',
        'rewards.claimFailed': 'Redemption failed',
        
        // Validation
        'validation.enterPlayerId': 'Please enter Player ID',
        'validation.invalidFormat': 'Player ID must be 8-9 digits',
        'validation.onlyNumbers': '⚠ Numbers only',
        'validation.needMore': 'Need {count} more digits',
        'validation.tooLong': '⚠ Maximum 9 digits',
        'validation.formatCorrect': '✓ Format correct',
        'validation.enterPassword': 'Please enter password',
        'validation.passwordLength': 'Password must be at least 4 characters',
        'validation.passwordMismatch': 'Passwords do not match',
        'validation.wrongPassword': 'Incorrect password',
        'validation.loginFailed': 'Login failed',
        'validation.serverError': 'Server connection failed',
    },
    
    'ja': {
        // Header
        'nav.matches': '試合',
        'nav.results': '📊 結果',
        'nav.mybets': '私の予想',
        'nav.game': '⚽ シュートゲーム',
        'nav.rewards': '🎁 報酬交換',
        'nav.leaderboard': 'ランキング',
        'nav.about': '📖 イベント説明',
        'btn.login': 'ログイン',
        'btn.logout': 'ログアウト',
        
        // Hero
        'hero.title': '2026 FIFA ワールドカップ',
        'hero.subtitle': '試合結果を予想して、あなたのサッカー眼を証明しよう',
        'hero.teams': '参加チーム',
        'hero.matches': '総試合数',
        'hero.hosts': '開催国',
        'hero.dailyLogin': 'デイリーログイン',
        'hero.dailyReward': 'コイン獲得',
        
        // Login Modal
        'login.title': 'GoalBet ログイン',
        'login.subtitle': 'プレイヤーIDを入力',
        'login.playerId': 'プレイヤーID（8〜9桁の数字）',
        'login.playerIdPlaceholder': '8〜9桁の数字IDを入力',
        'login.password': 'パスワード',
        'login.passwordPlaceholder': 'パスワードを入力',
        'login.setupPassword': 'パスワード設定',
        'login.setupPasswordPlaceholder': '4文字以上',
        'login.confirmPassword': 'パスワード確認',
        'login.confirmPasswordPlaceholder': 'パスワードを再入力',
        'login.notice': 'ゲームIDは一度入力すると変更できません。入力ミスはプレイヤーの責任となります。',
        'login.setupNotice': '初回ログインです。アカウントを保護するためにパスワードを設定してください。',
        'login.nextBtn': '次へ',
        'login.enterBtn': '入場',
        'login.setupBtn': 'パスワード設定してログイン',
        'login.changeId': '変更',
        'login.forgotPassword': 'パスワードを忘れた場合はサポートにお問い合わせください',
        
        // Filter
        'filter.all': '全試合',
        'filter.upcoming': '未開始',
        'filter.finished': '終了',
        'filter.allGroups': '全グループ',
        
        // Date picker
        'date.all': '全部',
        'date.allLabel': 'ALL',
        'date.weekPrefix': '',
        'date.weekdays': ['日', '月', '火', '水', '木', '金', '土'],
        
        // Match Card
        'match.vs': 'VS',
        'match.win': '勝',
        'match.betCount': '人が予想',
        'match.myBet': 'ベット済',
        'match.coins': 'コイン',
        
        // Game
        'game.title': '⚽ キーパーチャレンジ',
        'game.desc': '財神キーパーに挑戦！シュートを決めてコインをゲット！',
        'game.coins': 'サッカーコイン',
        'game.remaining': '本日残り',
        'game.dailyLogin': '🎁 デイリーログインボーナス',
        'game.claimed': '✅ 本日受取済',
        'game.left': '左',
        'game.center': '中央',
        'game.right': '右',
        'game.kickLeft': '左にシュート',
        'game.kickCenter': '中央にシュート',
        'game.kickRight': '右にシュート',
        'game.rulesTitle': '🏟️ ゲームルール',
        'game.rule1': 'シュート方向を選択（左、中央、右）',
        'game.rule2': 'キーパーが違う方向に飛べば得点！',
        'game.rule3': '得点で5~20コイン獲得',
        'game.rule4': '試合予想が当たると10コイン獲得',
        'game.rule5': '1日3回まで、翌日リセット',
        'game.rule6': 'コインを集めて報酬と交換',
        'game.scored': '得点',
        'game.keeperDived': 'キーパーは',
        'game.youShot': 'あなたは',
        'game.earned': '獲得',
        'game.saved': 'キーパーにセーブされました',
        'game.bothChose': '両方とも',
        'game.tryAgain': '次回頑張りましょう',
        'game.connectionError': '接続エラー',
        
        // Results
        'results.groupStage': 'グループステージ',
        'results.knockout': 'ノックアウト',
        'results.bracketTitle': '🏆 トーナメント表',
        'results.bracketHint': '← スクロールして全体を表示 →',
        
        // My Bets
        'mybets.title': '私の予想記録',
        'mybets.loginPrompt': 'ログインして予想記録を表示',
        
        // Leaderboard
        'leaderboard.title': '🏆 予想達人ランキング',
        
        // Rewards
        'rewards.title': '🎁 報酬交換',
        'rewards.claim': '交換',
        
        // Footer
        'footer.download': 'GoalBet アプリをダウンロード',
        'footer.follow': 'フォローする',
        'footer.about': '私たちについて',
        'footer.terms': '利用規約',
        'footer.privacy': 'プライバシーポリシー',
        'footer.faq': 'よくある質問',
        'footer.contact': 'サポートに連絡',
        'footer.copyright': '娯楽目的のみ',
        
        // Floating Widget
        'widget.joinFans': '公式コミュニティに参加',
        'widget.download': '今すぐダウンロード',
        'widget.follow': 'フォローする',
        'widget.top': 'TOP',
        
        // Bottom Strip
        'strip.message': 'まだダウンロードしていませんか？今すぐダウンロードして',
        'strip.betCoins': 'ベットコイン',
        'strip.winPrizes': 'を獲得、予想して賞品を獲得しよう！',
        
        // About Page
        'about.title': '📖 2026 FIFA ワールドカップ予想イベント説明',
        'about.intro.title': '🎯 イベント紹介',
        'about.intro.desc1': '2026 FIFA ワールドカップ予想イベントへようこそ！試合結果を予想し、サッカーコインを貯めて、豪華賞品と交換しよう！',
        'about.intro.desc2': '本イベントは予想ゲームと楽しいミニゲームを組み合わせ、ワールドカップを楽しみながら大賞を獲得するチャンスがあります！',
        'about.structure.title': '🏗️ サイト構造',
        'about.structure.matches': '試合',
        'about.structure.matchesDesc': '全試合スケジュールを確認し、お気に入りのチームにベット',
        'about.structure.results': '結果',
        'about.structure.resultsDesc': 'グループステージ順位表とトーナメント表を確認し、大会の進行を把握',
        'about.structure.mybets': '私の予想',
        'about.structure.mybetsDesc': '予想履歴と結果を確認し、的中率を追跡',
        'about.structure.game': 'シュートゲーム',
        'about.structure.gameDesc': '毎日ゴールキーパーに挑戦してサッカーコインを獲得',
        'about.structure.rewards': '報酬交換',
        'about.structure.rewardsDesc': '貯めたサッカーコインで豪華賞品と交換',
        'about.structure.leaderboard': 'ランキング',
        'about.structure.leaderboardDesc': 'トップ予想者を確認し、他のプレイヤーと競争',
        'about.rules.title': '📋 イベントルール',
        'about.intro.title': '🎮 イベント概要',
        'about.rules.register.title': '登録',
        'about.rules.register.desc': 'ゲーム内の数字ID（8〜9桁）を使用してください。ID入力後、このイベントサイトのパスワードを設定する必要があります。',
        'about.rules.predict.title': '予想する',
        'about.rules.predict.desc': '試合開始前に、勝つと思うチームを選び、サッカーコインをベット（最低1コイン）。',
        'about.rules.odds.title': 'オッズルール',
        'about.rules.odds.desc': '予想的中：1:1配当（10ベット、10勝利、20獲得）<br>予想外れ：ベット額を失う<br>引き分け：ベット額返金',
        'about.rules.coins.title': 'シルバー＆ゴールドコイン獲得',
        'about.rules.coins.desc': '• デイリーチェックイン：ホームページの「デイリーログイン」ボタンをクリックして1シルバーコイン獲得<br>• シュートゲーム：毎日3回チャンス、成功ごとに5-20シルバーコイン獲得<br>• 予想的中：1シルバーコインで1ゴールドコイン獲得（シルバーコインは当日有効、ゴールドコインは累積）',
        'about.rules.exchange.title': '報酬交換',
        'about.rules.exchange.desc': 'サッカーコインを貯めたら、報酬ページで好きな賞品と交換できます。1サッカーコイン = ゲーム内100万コイン。',
        'about.rules.settlement.title': 'イベント精算',
        'about.rules.settlement.desc': 'ワールドカップ決勝後にイベント精算。残りコインは自動的にゲーム内通貨に変換されます。',
        'about.gameGuide.title': '⚽ シュートゲームガイド',
        'about.gameGuide.step': 'ステップ',
        'about.gameGuide.step1': 'シュート方向を選択（左、中央、右）',
        'about.gameGuide.step2': 'ゴールキーパーがランダムに一方向に飛ぶ',
        'about.gameGuide.step3': '方向が異なればゴール！1サッカーコイン獲得',
        'about.gameGuide.note': '1日3回まで、00:00にリセット',
        'about.notice.title': '⚠️ 注意事項',
        'about.notice.item1': 'プレイヤーIDは一度入力すると変更できません、慎重に確認してください',
        'about.notice.item2': '各試合は1回のみ予想可能、送信後は変更不可',
        'about.notice.item3': '試合開始後は予想不可',
        'about.notice.item4': 'サッカーコインは譲渡・取引不可',
        'about.notice.item5': '最終解釈権は主催者に帰属',
        'about.notice.item6': '本イベントは娯楽目的のみ、責任を持って参加してください',
        'about.contact.title': '💬 サポートが必要ですか？',
        'about.contact.desc': 'ご質問やサポートが必要な場合は、サポートチームにお問い合わせください：',
        'about.contact.messenger': 'Facebookサポート',
        'about.contact.email': 'メールサポート',
        
        // Toast messages
        'toast.welcome': 'おかえりなさい',
        'toast.logout': 'ログアウトしました',
        'toast.loginRequired': '先にログインしてください',
        'toast.betSuccess': 'ベット成功',
        'toast.betFailed': 'ベット失敗',
        'toast.claimSuccess': '受取成功',
        'toast.alreadyClaimed': '本日受取済',
        
        // Common
        'common.loading': '読み込み中...',
        'common.noData': 'データなし',
        'common.confirm': '確認',
        'common.cancel': 'キャンセル',
        
        // Match status
        'status.upcoming': '未開始',
        'status.finished': '終了',
        
        // Bet related
        'bet.minAmount': '最低ベット額：1サッカーコイン',
        'bet.confirmTitle': 'ベットを確認しますか？',
        'bet.odds': '正解で1:1配当',
        'bet.winExample': '{amount}ベット、{amount}勝利、{total}獲得',
        'bet.loseWarning': '不正解の場合はベット額を失います',
        'bet.enterAmount': 'ベット額を入力（最低1）：',
        'bet.selectTeam': '{team}の勝利にベット',
        
        // My Bets
        'mybets.noBets': 'まだ予想記録がありません。試合を選んで予想しましょう！',
        'mybets.prediction': '予想：{pick}勝',
        'mybets.correct': '予想的中 🎉',
        'mybets.wrong': '予想外れ',
        'mybets.draw': '引き分け返金',
        'mybets.pending': '結果待ち',
        
        // Leaderboard
        'leaderboard.noData': 'ランキングデータなし',
        'leaderboard.rank': '順位',
        'leaderboard.correct': '{wins}/{total}的中',
        
        // Results
        'results.noData': '試合データなし',
        'results.notPlayed': '未試合',
        'results.draw': '引き分け',
        'results.rank': '順位',
        'results.team': 'チーム',
        'results.played': '試',
        'results.win': '勝',
        'results.drawShort': '分',
        'results.lose': '負',
        'results.points': '勝点',
        
        // Game messages
        'game.limitReached': '本日の回数制限に達しました',
        'game.connectionError': 'ゲーム接続失敗',
        'game.goal': '⚽ ゴール！',
        'game.save': '🧤 セーブ！',
        'game.scored': '🎉 ゴール！キーパーは{keeper}に飛び、あなたは{player}にシュート！1サッカーコイン獲得！',
        'game.missed': '😢 キーパーに止められました！次回頑張りましょう！',
        'game.dirLeft': '左',
        'game.dirCenter': '中央',
        'game.dirRight': '右',
        
        // Rewards
        'rewards.confirmClaim': '「{name}」を交換しますか？',
        'rewards.claimSuccess': '🎉 交換成功！「{name}」を獲得',
        'rewards.claimFailed': '交換失敗',
        
        // Validation
        'validation.enterPlayerId': 'プレイヤーIDを入力してください',
        'validation.invalidFormat': 'プレイヤーIDは8〜9桁の数字である必要があります',
        'validation.onlyNumbers': '⚠ 数字のみ入力可能',
        'validation.needMore': 'あと{count}桁必要',
        'validation.tooLong': '⚠ 最大9桁',
        'validation.formatCorrect': '✓ 形式正しい',
        'validation.enterPassword': 'パスワードを入力してください',
        'validation.passwordLength': 'パスワードは4文字以上必要',
        'validation.passwordMismatch': 'パスワードが一致しません',
        'validation.wrongPassword': 'パスワードが間違っています',
        'validation.loginFailed': 'ログイン失敗',
        'validation.serverError': 'サーバー接続失敗',
    }
};

// Current language (default: zh-TW)
let currentLang = localStorage.getItem('goalbet_lang') || 'zh-TW';

// Get translation - MUST be global
window.t = function(key) {
    const translation = translations[currentLang]?.[key] || translations['zh-TW'][key] || key;
    return translation;
};

// Translate team/country name - MUST be global
window.tTeam = function(teamName) {
    if (!teamName) return teamName;
    // If current language is zh-TW, return original name
    if (currentLang === 'zh-TW') return teamName;
    // Otherwise, look up translation
    return teamTranslations[currentLang]?.[teamName] || teamName;
};

// Set language - MUST be global
window.setLanguage = function(lang) {
    if (!translations[lang]) {
        console.error('Language not found:', lang);
        return;
    }
    currentLang = lang;
    localStorage.setItem('goalbet_lang', lang);
    updatePageLanguage();
    updateIntroContent(lang);
    
    // Trigger custom event to notify app.js to re-render dynamic content
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
};

// Update intro content based on language
function updateIntroContent(lang) {
    const introContent = document.querySelector('.intro-content');
    if (!introContent) return;
    
    const content = {
        'zh-TW': `
            <p><strong>參與方式：</strong>玩家透過遊戲中的遊戲 ID 登入網站，即可參與預測活動。未擁有遊戲 ID 的玩家，請先下載遊戲取得您的專屬 ID。</p>
            
            <p><strong>足球銀幣：</strong></p>
            <ul>
                <li>每天登入可獲得 <span class="highlight">1 枚足球銀幣</span>（首頁領取）</li>
                <li>參與射門遊戲，一日 3 次機會，最多可獲得 <span class="highlight">3 枚銀幣</span></li>
                <li>銀幣可用於下注預測比賽</li>
                <li><span class="warning">⚠️ 當日未使用的銀幣將會消失</span></li>
            </ul>
            
            <p><strong>足球金幣：</strong></p>
            <ul>
                <li>下注規則：<span class="highlight">1 銀幣贏取 1 金幣</span></li>
                <li>金幣可繼續用於下注（優先使用銀幣，不足時才使用金幣）</li>
                <li>活動期間可使用金幣在 <span class="highlight-gold">金幣商城兌換獎品</span></li>
                <li>活動結束後，依照 <span class="highlight-gold">排行榜名次發放排行榜獎勵</span></li>
            </ul>
            
            <p><strong>下注規則：</strong></p>
            <ul>
                <li>下注時優先使用銀幣，銀幣不足時會詢問是否使用金幣</li>
                <li>下注後不可更改決定</li>
            </ul>
            
            <p><strong>派獎方式：</strong>活動結束後，依照排行榜名次發放對應獎勵。</p>
        `,
        'en': `
            <p><strong>How to Participate:</strong> Login with your in-game ID to join the prediction event. Don't have a game ID? Download the game first to get your exclusive ID.</p>
            
            <p><strong>Silver Coins:</strong></p>
            <ul>
                <li>Get <span class="highlight">1 Silver Coin</span> daily (claim on homepage)</li>
                <li>Play penalty kick game, 3 chances per day, earn up to <span class="highlight">3 Silver Coins</span></li>
                <li>Use Silver Coins to bet on match predictions</li>
                <li><span class="warning">⚠️ Unused Silver Coins expire daily</span></li>
            </ul>
            
            <p><strong>Gold Coins:</strong></p>
            <ul>
                <li>Betting rule: <span class="highlight">1 Silver Coin wins 1 Gold Coin</span></li>
                <li>Gold Coins can be used for betting (Silver Coins used first, Gold Coins when insufficient)</li>
                <li>Redeem prizes in <span class="highlight-gold">Coin Shop</span> during event</li>
                <li>Receive <span class="highlight-gold">Leaderboard Rewards</span> based on ranking after event ends</li>
            </ul>
            
            <p><strong>Betting Rules:</strong></p>
            <ul>
                <li>Silver Coins used first; system asks to use Gold Coins when insufficient</li>
                <li>Bets cannot be changed after placement</li>
            </ul>
            
            <p><strong>Prize Distribution:</strong> Rewards distributed based on leaderboard ranking after event ends.</p>
        `,
        'ja': `
            <p><strong>参加方法：</strong>ゲーム内のIDでログインして予想イベントに参加できます。ゲームIDをお持ちでない方は、まずゲームをダウンロードして専用IDを取得してください。</p>
            
            <p><strong>シルバーコイン：</strong></p>
            <ul>
                <li>毎日ログインで <span class="highlight">1枚のシルバーコイン</span> 獲得（ホームページで受取）</li>
                <li>PKゲームに参加、1日3回のチャンス、最大 <span class="highlight">3枚のシルバーコイン</span> 獲得可能</li>
                <li>シルバーコインで試合予想にベット可能</li>
                <li><span class="warning">⚠️ 当日未使用のシルバーコインは消失します</span></li>
            </ul>
            
            <p><strong>ゴールドコイン：</strong></p>
            <ul>
                <li>ベットルール：<span class="highlight">シルバーコイン1枚でゴールドコイン1枚獲得</span></li>
                <li>ゴールドコインもベットに使用可能（シルバーコイン優先、不足時にゴールドコイン使用）</li>
                <li>イベント期間中、<span class="highlight-gold">コインショップで賞品と交換可能</span></li>
                <li>イベント終了後、<span class="highlight-gold">ランキング順位に応じて報酬を配布</span></li>
            </ul>
            
            <p><strong>ベットルール：</strong></p>
            <ul>
                <li>ベット時はシルバーコイン優先、不足時にゴールドコイン使用確認</li>
                <li>ベット後は変更不可</li>
            </ul>
            
            <p><strong>賞品配布：</strong>イベント終了後、ランキング順位に応じて報酬を配布。</p>
        `
    };
    
    introContent.innerHTML = content[lang] || content['zh-TW'];
}

// Update all text on page
function updatePageLanguage() {
    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translation = window.t(key);
        
        // Check if it's an input placeholder
        if (el.tagName === 'INPUT' && el.hasAttribute('placeholder')) {
            el.placeholder = translation;
        } else {
            el.textContent = translation;
        }
    });
    
    // Update HTML lang attribute
    document.documentElement.lang = currentLang === 'zh-TW' ? 'zh-Hant' : currentLang;
}

// Initialize language on page load
document.addEventListener('DOMContentLoaded', () => {
    updatePageLanguage();
    updateIntroContent(currentLang);
});
