// ===== GoalBet - World Cup Prediction App =====

const API = '';  // Same origin

document.addEventListener('DOMContentLoaded', () => {
    const loginModal = document.getElementById('loginModal');
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const closeModal = document.getElementById('closeModal');
    const playerIdInput = document.getElementById('playerId');
    const userInfo = document.getElementById('userInfo');
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const heroDailyLoginBtn = document.getElementById('heroDailyLoginBtn');

    let currentUser = localStorage.getItem('goalbet_user') || null;

    // ===== Language Selector =====
    const langSelector = document.getElementById('langSelector');
    
    // Set initial value from localStorage
    const savedLang = localStorage.getItem('goalbet_lang') || 'zh-TW';
    langSelector.value = savedLang;
    
    // Handle language change
    langSelector.addEventListener('change', (e) => {
        const lang = e.target.value;
        console.log('Language changed to:', lang);
        window.setLanguage(lang);
    });

    // ===== Auto login from localStorage =====
    if (currentUser) {
        showLoggedIn(currentUser);
        // Immediately fetch real state from server
        fetch(`${API}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ player_id: currentUser })
        })
        .then(res => {
            if (res.status === 403) {
                // Player is banned
                return res.json().then(data => {
                    showBannedMessage();
                    throw new Error('banned');
                });
            }
            return res.json();
        })
        .then(data => {
            if (data && data.success) {
                updateGameUI(data.coins, data.remaining_kicks);
            }
        })
        .catch(err => {
            if (err.message !== 'banned') console.error(err);
        });
    }

    function showBannedMessage() {
        // Show banned overlay
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay active';
        overlay.innerHTML = `
            <div class="modal-content" style="text-align:center">
                <div style="font-size:48px; margin-bottom:16px">⚠️</div>
                <h2 style="color:#e74c3c; margin-bottom:12px">帳號異常</h2>
                <p style="color:#6c757d; margin-bottom:24px">請您聯繫客服諮詢</p>
                <button class="btn-primary" onclick="localStorage.removeItem('goalbet_user'); location.reload();">
                    返回首頁
                </button>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    function updateGameUI(coins, remaining) {
        const gameCoins = document.getElementById('gameCoins');
        const rewardCoins = document.getElementById('rewardCoins');
        const remainEl = document.getElementById('remainingKicks');
        const headerCoins = document.getElementById('headerCoinsValue');
        const kickButtons = document.querySelectorAll('.kick-btn');

        if (gameCoins) gameCoins.textContent = coins;
        if (rewardCoins) rewardCoins.textContent = coins;
        if (headerCoins) headerCoins.textContent = coins;
        if (remainEl) remainEl.textContent = remaining;

        if (remaining <= 0) {
            kickButtons.forEach(b => { b.disabled = true; });
        } else {
            kickButtons.forEach(b => { b.disabled = false; });
        }
    }

    // ===== Open Login Modal =====
    loginBtn.addEventListener('click', () => {
        goToStep1();
        loginModal.classList.add('active');
    });

    // ===== Close Login Modal =====
    closeModal.addEventListener('click', () => {
        loginModal.classList.remove('active');
    });

    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.classList.remove('active');
        }
    });

    // ===== Login Flow (3 steps) =====
    let loginPlayerId = '';

    // Step 1: Next button - check player
    document.getElementById('loginNextBtn').addEventListener('click', checkPlayer);
    
    // Also trigger on Enter in player ID field
    playerIdInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            checkPlayer();
        }
    });

    // Real-time validation hint
    playerIdInput.addEventListener('input', () => {
        const val = playerIdInput.value.trim();
        const hint = document.getElementById('playerIdHint');
        if (!val) {
            hint.textContent = '';
            hint.className = 'input-hint';
        } else if (!/^\d+$/.test(val)) {
            hint.textContent = t('validation.onlyNumbers');
            hint.className = 'input-hint error';
        } else if (val.length < 8) {
            hint.textContent = t('validation.needMore').replace('{count}', 8 - val.length);
            hint.className = 'input-hint error';
        } else if (val.length > 9) {
            hint.textContent = t('validation.tooLong');
            hint.className = 'input-hint error';
        } else {
            hint.textContent = t('validation.formatCorrect');
            hint.className = 'input-hint success';
        }
    });

    async function checkPlayer() {
        const playerId = playerIdInput.value.trim();
        const hint = document.getElementById('playerIdHint');

        // Validate: must be 8-9 digits only
        if (!playerId) {
            showToast(t('validation.enterPlayerId'), 'error');
            return;
        }
        if (!/^\d{8,9}$/.test(playerId)) {
            hint.textContent = t('validation.invalidFormat');
            hint.className = 'input-hint error';
            showToast(t('validation.invalidFormat'), 'error');
            return;
        }

        try {
            const res = await fetch(`${API}/api/check-player`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ player_id: playerId })
            });

            if (res.status === 403) {
                showBannedMessage();
                return;
            }

            const data = await res.json();
            loginPlayerId = playerId;

            // Hide step 1
            document.getElementById('loginStep1').classList.add('hidden');

            if (data.exists && data.has_password) {
                // Has password -> show login step
                document.getElementById('loginStep2').classList.remove('hidden');
                document.getElementById('loginPlayerDisplay').textContent = `🎮 ${playerId}`;
                document.getElementById('loginTagline').textContent = t('login.password');
                document.getElementById('playerPassword').focus();
            } else {
                // No password -> show setup step
                document.getElementById('loginStep3').classList.remove('hidden');
                document.getElementById('setupPlayerDisplay').textContent = `🎮 ${playerId}`;
                document.getElementById('loginTagline').textContent = t('login.setupNotice');
                document.getElementById('setupPassword').focus();
            }
        } catch (err) {
            showToast(t('validation.serverError'), 'error');
        }
    }

    // Change ID buttons (go back to step 1)
    document.getElementById('loginChangeId').addEventListener('click', () => goToStep1());
    document.getElementById('setupChangeId').addEventListener('click', () => goToStep1());

    function goToStep1() {
        document.getElementById('loginStep1').classList.remove('hidden');
        document.getElementById('loginStep2').classList.add('hidden');
        document.getElementById('loginStep3').classList.add('hidden');
        document.getElementById('loginTagline').textContent = t('login.subtitle');
        document.getElementById('playerPassword').value = '';
        document.getElementById('setupPassword').value = '';
        document.getElementById('setupPasswordConfirm').value = '';
        playerIdInput.focus();
    }

    // Form submit (handles both step 2 and step 3)
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const step2Visible = !document.getElementById('loginStep2').classList.contains('hidden');
        const step3Visible = !document.getElementById('loginStep3').classList.contains('hidden');

        let password = '';
        let isSetup = false;

        if (step2Visible) {
            // Login with password
            password = document.getElementById('playerPassword').value;
            if (!password) {
                showToast(t('validation.enterPassword'), 'error');
                return;
            }
        } else if (step3Visible) {
            // Setup password
            password = document.getElementById('setupPassword').value;
            const confirm = document.getElementById('setupPasswordConfirm').value;
            if (!password || password.length < 4) {
                showToast(t('validation.passwordLength'), 'error');
                return;
            }
            if (password !== confirm) {
                showToast(t('validation.passwordMismatch'), 'error');
                return;
            }
            isSetup = true;
        }

        try {
            const res = await fetch(`${API}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    player_id: loginPlayerId,
                    password: password,
                    is_setup: isSetup
                })
            });
            const data = await res.json();

            if (res.status === 403) {
                showBannedMessage();
                return;
            }

            if (res.status === 401) {
                showToast(t('validation.wrongPassword'), 'error');
                return;
            }

            if (res.ok && data.success) {
                currentUser = loginPlayerId;
                localStorage.setItem('goalbet_user', loginPlayerId);
                showLoggedIn(loginPlayerId);
                loginModal.classList.remove('active');
                showToast(t('toast.welcome') + `，${loginPlayerId}！`);
                updateGameUI(data.coins, data.remaining_kicks);
                loadMyBets();
                loadCoins(); // Check daily login status for new account
                goToStep1(); // Reset form
            } else {
                showToast(data.error || t('validation.loginFailed'), 'error');
            }
        } catch (err) {
            showToast(t('validation.serverError'), 'error');
        }
    });

    // ===== Logout =====
    logoutBtn.addEventListener('click', () => {
        currentUser = null;
        localStorage.removeItem('goalbet_user');
        loginBtn.classList.remove('hidden');
        userInfo.classList.add('hidden');
        showToast(t('toast.logout'));
        // Reset bet buttons
        document.querySelectorAll('.odds-btn.selected').forEach(b => {
            b.classList.remove('selected');
        });
        document.querySelectorAll('.odds-btn:disabled').forEach(b => {
            b.disabled = false;
            b.style.cursor = 'pointer';
        });
        // Reset daily login button
        heroDailyLoginBtn.disabled = false;
        heroDailyLoginBtn.innerHTML = '<span class="daily-icon">🎁</span><span class="daily-text"><span class="daily-title" data-i18n="hero.dailyLogin">' + t('hero.dailyLogin') + '</span><span class="daily-reward" data-i18n="hero.dailyReward">' + t('hero.dailyReward') + '</span></span>';
    });

    function showLoggedIn(playerId) {
        userAvatar.textContent = playerId.charAt(0).toUpperCase();
        userName.textContent = playerId;
        loginBtn.classList.add('hidden');
        userInfo.classList.remove('hidden');
    }

    // ===== Navigation Tabs =====
    const navLinks = document.querySelectorAll('.nav-link');
    const tabContents = document.querySelectorAll('.tab-content');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.dataset.tab;

            if ((tab === 'mybets' || tab === 'game' || tab === 'rewards') && !currentUser) {
                loginModal.classList.add('active');
                return;
            }

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(`${tab}Tab`).classList.add('active');

            // Scroll to content area
            document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth' });

            if (tab === 'mybets') loadMyBets();
            if (tab === 'leaderboard') loadLeaderboard();
            if (tab === 'game') loadCoins();
            if (tab === 'rewards') { loadCoins(); loadRewards(); }
            if (tab === 'results') loadResults();
        });
    });

    // ===== Filter Buttons =====
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            applyFilters();
        });
    });

    // ===== Group Filter =====
    const groupFilter = document.getElementById('groupFilter');
    groupFilter.addEventListener('change', () => {
        applyFilters();
    });

    // ===== Load Matches =====
    let allMatchesData = [];
    let selectedDate = 'all';

    async function loadMatches() {
        try {
            const res = await fetch(`${API}/api/matches`);
            allMatchesData = await res.json();

            // Sort: HOT first, then upcoming by time, then finished by time
            allMatchesData.sort((a, b) => {
                // HOT always first
                if (a.is_hot && !b.is_hot) return -1;
                if (!a.is_hot && b.is_hot) return 1;

                // Then upcoming before finished
                const statusOrder = { 'upcoming': 0, 'finished': 1 };
                const statusA = statusOrder[a.status] ?? 0;
                const statusB = statusOrder[b.status] ?? 0;
                if (statusA !== statusB) return statusA - statusB;

                // Then by time
                return a.match_time.localeCompare(b.match_time);
            });

            buildDatePicker(allMatchesData);
            renderMatches(allMatchesData);
        } catch (err) {
            console.error('Failed to load matches:', err);
        }
    }

    // ===== Date Picker =====
    function buildDatePicker(matches) {
        const dateTabs = document.getElementById('dateTabs');
        const dates = new Set();

        matches.forEach(m => {
            // Convert to local date
            const matchTimeUTC = m.match_time.replace(' ', 'T') + 'Z';
            const localDate = new Date(matchTimeUTC);
            const dateStr = `${localDate.getFullYear()}-${String(localDate.getMonth()+1).padStart(2,'0')}-${String(localDate.getDate()).padStart(2,'0')}`;
            dates.add(dateStr);
        });

        const sortedDates = [...dates].sort();
        const weekDays = t('date.weekdays');
        const weekPrefix = t('date.weekPrefix');

        let html = `<button class="date-tab active" data-date="all">
            <span class="date-day">${t('date.all')}</span>
            <span class="date-num">${t('date.allLabel')}</span>
        </button>`;

        sortedDates.forEach(dateStr => {
            const d = new Date(dateStr + 'T12:00:00');
            const month = d.getMonth() + 1;
            const day = d.getDate();
            const weekDay = weekDays[d.getDay()];
            html += `<button class="date-tab" data-date="${dateStr}">
                <span class="date-day">${month}/${day}</span>
                <span class="date-num">${weekPrefix}${weekDay}</span>
            </button>`;
        });

        dateTabs.innerHTML = html;

        dateTabs.querySelectorAll('.date-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                dateTabs.querySelectorAll('.date-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                selectedDate = tab.dataset.date;
                applyFilters();
            });
        });

        document.getElementById('datePrev').addEventListener('click', () => {
            dateTabs.scrollBy({ left: -200, behavior: 'smooth' });
        });
        document.getElementById('dateNext').addEventListener('click', () => {
            dateTabs.scrollBy({ left: 200, behavior: 'smooth' });
        });
    }

    function applyFilters() {
        let filtered = [...allMatchesData];

        // Date filter (compare in local timezone)
        if (selectedDate !== 'all') {
            filtered = filtered.filter(m => {
                const matchTimeUTC = m.match_time.replace(' ', 'T') + 'Z';
                const localDate = new Date(matchTimeUTC);
                const localDateStr = `${localDate.getFullYear()}-${String(localDate.getMonth()+1).padStart(2,'0')}-${String(localDate.getDate()).padStart(2,'0')}`;
                return localDateStr === selectedDate;
            });
        }

        // Status filter
        const activeStatusBtn = document.querySelector('.filter-btn.active');
        const statusFilter = activeStatusBtn ? activeStatusBtn.dataset.filter : 'all';
        if (statusFilter !== 'all') {
            filtered = filtered.filter(m => m.status === statusFilter);
        }

        // Group filter
        const groupValue = document.getElementById('groupFilter').value;
        if (groupValue !== 'all') {
            filtered = filtered.filter(m => m.group_name.includes(groupValue));
        }

        // Sort: HOT first, then upcoming, then finished, then by time
        filtered.sort((a, b) => {
            if (a.is_hot && !b.is_hot) return -1;
            if (!a.is_hot && b.is_hot) return 1;
            const statusOrder = { 'upcoming': 0, 'finished': 1 };
            const statusA = statusOrder[a.status] ?? 0;
            const statusB = statusOrder[b.status] ?? 0;
            if (statusA !== statusB) return statusA - statusB;
            return a.match_time.localeCompare(b.match_time);
        });

        renderMatches(filtered);
    }

    function renderMatches(matches) {
        const grid = document.getElementById('matchesGrid');
        grid.innerHTML = '';

        // Get user timezone info
        const tzOffset = new Date().getTimezoneOffset(); // in minutes
        const tzHours = -(tzOffset / 60);
        const tzLabel = `GMT${tzHours >= 0 ? '+' : ''}${tzHours}`;

        matches.forEach(match => {
            const statusClass = match.status;
            const statusLabel = t(`status.${match.status}`) || match.status;
            const badgeClass = {
                'upcoming': 'upcoming-badge',
                'finished': 'finished-badge'
            }[match.status] || 'upcoming-badge';

            // Convert match time to local timezone
            const matchTimeUTC = match.match_time.replace(' ', 'T') + 'Z'; // treat as UTC
            const localDate = new Date(matchTimeUTC);
            const timeDisplay = match.status === 'finished' ? t('status.finished') :
                `${String(localDate.getMonth()+1).padStart(2,'0')}/${String(localDate.getDate()).padStart(2,'0')} ${String(localDate.getHours()).padStart(2,'0')}:${String(localDate.getMinutes()).padStart(2,'0')} (${tzLabel})`;

            const scoreHtml = (match.score_a !== null && match.score_b !== null) ? `
                <span class="team-score">${match.score_a}</span>
            ` : '';
            const scoreBHtml = (match.score_a !== null && match.score_b !== null) ? `
                <span class="team-score">${match.score_b}</span>
            ` : '';

            const winnerA = match.winner === match.team_a ? 'winner' : '';
            const winnerB = match.winner === match.team_b ? 'winner' : '';

            let oddsHtml = '';
            if (match.status === 'finished') {
                const winA = match.winner === match.team_a ? 'result-win' : 'result-lose';
                const winB = match.winner === match.team_b ? 'result-win' : 'result-lose';
                const checkA = match.winner === match.team_a ? ' ✓' : '';
                const checkB = match.winner === match.team_b ? ' ✓' : '';
                oddsHtml = `
                    <button class="odds-btn ${winA}" disabled>
                        <span class="odds-team">${tTeam(match.team_a)} ${t('match.win')}${checkA}</span>
                    </button>
                    <button class="odds-btn ${winB}" disabled>
                        <span class="odds-team">${tTeam(match.team_b)} ${t('match.win')}${checkB}</span>
                    </button>
                `;
            } else {
                oddsHtml = `
                    <button class="odds-btn" data-match-id="${match.id}" data-pick="${match.team_a}">
                        <span class="odds-team">${tTeam(match.team_a)} ${t('match.win')}</span>
                    </button>
                    <button class="odds-btn" data-match-id="${match.id}" data-pick="${match.team_b}">
                        <span class="odds-team">${tTeam(match.team_b)} ${t('match.win')}</span>
                    </button>
                `;
            }

            const card = document.createElement('div');
            card.className = `match-card ${statusClass}${match.is_hot ? ' hot-game' : ''}`;
            card.dataset.group = match.group_name;
            card.innerHTML = `
                <div class="match-header">
                    ${match.is_hot ? '<span class="hot-badge">🔥 HOT</span>' : ''}
                    <span class="match-status ${badgeClass}">${statusLabel}</span>
                    <span class="match-group">${match.group_name}</span>
                    <span class="match-time">${timeDisplay}</span>
                </div>
                <div class="match-teams">
                    <div class="team ${winnerA}">
                        <div class="team-flag">${match.flag_a}</div>
                        <span class="team-name">${tTeam(match.team_a)}</span>
                        ${scoreHtml}
                    </div>
                    <div class="match-vs">${t('match.vs')}</div>
                    <div class="team ${winnerB}">
                        ${scoreBHtml}
                        <span class="team-name">${tTeam(match.team_b)}</span>
                        <div class="team-flag">${match.flag_b}</div>
                    </div>
                </div>
                <div class="match-odds">${oddsHtml}</div>
                <div class="match-footer" data-match-id="${match.id}">
                    <span class="match-volume"><i class="fas fa-users"></i> <span class="bet-count">--</span> ${t('match.betCount')}</span>
                </div>
            `;
            grid.appendChild(card);

            // Load bet count
            loadBetCount(match.id);
        });

        // Bind bet buttons
        bindBetButtons();

        // Show existing bets on cards
        if (currentUser) loadActiveBets();
    }

    async function loadActiveBets() {
        try {
            const res = await fetch(`${API}/api/bets/${currentUser}/active`);
            const activeBets = await res.json();
            
            Object.keys(activeBets).forEach(matchId => {
                const bet = activeBets[matchId];
                const card = document.querySelector(`.match-footer[data-match-id="${matchId}"]`);
                if (card) {
                    const existingBadge = card.querySelector('.my-bet-badge');
                    if (!existingBadge) {
                        const badge = document.createElement('span');
                        badge.className = 'my-bet-badge';
                        badge.innerHTML = `<i class="fas fa-check-circle"></i> ${t('match.myBet')} ${tTeam(bet.pick)} ${bet.amount} ${t('match.coins')}`;
                        card.appendChild(badge);
                    }
                    // Disable buttons for this match
                    const matchCard = card.closest('.match-card');
                    if (matchCard) {
                        matchCard.querySelectorAll('.odds-btn').forEach(b => {
                            b.disabled = true;
                            b.style.cursor = 'default';
                            if (b.dataset.pick === bet.pick) b.classList.add('selected');
                        });
                    }
                }
            });
        } catch (err) {}
    }

    async function loadBetCount(matchId) {
        try {
            const res = await fetch(`${API}/api/matches/${matchId}/count`);
            const data = await res.json();
            const el = document.querySelector(`.match-footer[data-match-id="${matchId}"] .bet-count`);
            if (el) el.textContent = data.count;
        } catch (err) {}
    }

    function bindBetButtons() {
        document.querySelectorAll('.odds-btn[data-match-id]').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (!currentUser) {
                    loginModal.classList.add('active');
                    return;
                }

                const matchId = btn.dataset.matchId;
                const pick = btn.dataset.pick;
                const card = btn.closest('.match-card');
                const teams = card.querySelectorAll('.team-name');
                const matchText = `${teams[0].textContent} vs ${teams[1].textContent}`;

                // Prompt for amount
                const amount = prompt(t('bet.selectTeam').replace('{team}', pick) + `\n\n${matchText}\n\n` + t('bet.enterAmount'), '1');
                if (!amount) return;

                const betAmount = parseInt(amount);
                if (isNaN(betAmount) || betAmount < 1) {
                    showToast(t('bet.minAmount'), 'error');
                    return;
                }

                const confirmMsg = t('bet.confirmTitle') + `\n\n${matchText}\n` + 
                    t('mybets.prediction').replace('{pick}', pick) + `\n` +
                    t('bet.enterAmount').replace('（最低 1）：', '') + `${betAmount} ` + t('game.coins') + `\n\n` +
                    `📌 ` + t('bet.odds') + ` (` + t('bet.winExample').replace('{amount}', betAmount).replace('{amount}', betAmount).replace('{total}', betAmount * 2) + `)\n` +
                    `❌ ` + t('bet.loseWarning');
                const confirmed = confirm(confirmMsg);
                if (!confirmed) return;

                try {
                    const res = await fetch(`${API}/api/bets`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            player_id: currentUser,
                            match_id: parseInt(matchId),
                            pick: pick,
                            amount: betAmount
                        })
                    });
                    const data = await res.json();

                    if (res.ok) {
                        showToast(`✅ ${data.message}`, 'success');
                        card.querySelectorAll('.odds-btn').forEach(b => {
                            b.disabled = true;
                            b.style.cursor = 'default';
                            b.classList.remove('selected');
                        });
                        btn.classList.add('selected');
                        loadBetCount(matchId);
                        loadCoins();
                    } else {
                        showToast(data.error || t('toast.betFailed'), 'error');
                    }
                } catch (err) {
                    showToast(t('validation.serverError'), 'error');
                }
            });
        });
    }

    // ===== Results Tab =====
    // Results sub-tabs
    document.querySelectorAll('.results-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.results-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.results-tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            const target = btn.dataset.rtab;
            document.getElementById(`${target}ResultsTab`).classList.add('active');

            if (target === 'knockout') renderSvgBracket();
        });
    });

    let svgBracketRendered = false;
    async function renderSvgBracket() {
        if (svgBracketRendered) return;
        svgBracketRendered = true;

        const wrapper = document.getElementById('bracketSvgWrapper');
        if (!wrapper) return;

        // Fetch matches to find knockout data
        let knockoutMatches = [];
        try {
            const res = await fetch(`${API}/api/matches`);
            const allMatches = await res.json();
            knockoutMatches = allMatches.filter(m =>
                m.group_name && (
                    m.group_name.includes('32') || m.group_name.includes('16') ||
                    m.group_name.includes('8') || m.group_name.includes('4') ||
                    m.group_name === '準決賽' || m.group_name === '決賽' ||
                    m.group_name === '冠軍賽' || m.group_name === '季軍賽'
                )
            );
        } catch (e) {
            console.error('Failed to load knockout matches:', e);
        }

        // Build knockout data map by round
        const knockoutByRound = { '32強': [], '16強': [], '8強': [], '準決賽': [], '決賽': [] };
        knockoutMatches.forEach(m => {
            const g = m.group_name;
            if (g.includes('32')) knockoutByRound['32強'].push(m);
            else if (g.includes('16')) knockoutByRound['16強'].push(m);
            else if (g.includes('8')) knockoutByRound['8強'].push(m);
            else if (g.includes('準決賽') || g.includes('4強')) knockoutByRound['準決賽'].push(m);
            else if (g.includes('決賽') || g.includes('冠軍')) knockoutByRound['決賽'].push(m);
        });

        // 2026 World Cup: 48 teams, top 2 per group (24) + 8 best 3rd = 32 teams in knockout
        // Structure: Round of 32 (16 matches) → Round of 16 (8) → QF (4) → SF (2) → Final (1)
        const roundLabels = ['32 強', '16 強', '8 強', '準決賽', '決賽'];
        const matchCounts = [16, 8, 4, 2, 1];
        const rounds = 5;

        // Layout constants
        const matchW = 160, matchH = 52, connW = 36, padTop = 40, padLeft = 30;
        const baseGap = 6; // gap between matches in first round
        const firstRoundSpacing = matchH + baseGap;
        const totalH = matchCounts[0] * firstRoundSpacing + padTop + 20;
        const totalW = rounds * (matchW + connW) + padLeft + 20;

        // FIFA 2026 Round of 32 bracket positions (official draw structure)
        // Format: [teamA position, teamB position]
        const bracketPositions = [
            ['A1', 'C2'], ['B1', 'D2'], ['E1', 'G2'], ['F1', 'H2'],
            ['I1', 'K2'], ['J1', 'L2'], ['A2', 'C1'], ['B2', 'D1'],
            ['E2', 'G1'], ['F2', 'H1'], ['I2', 'K1'], ['J2', 'L1'],
            ['3rd A/B', '3rd C/D'], ['3rd E/F', '3rd G/H'],
            ['3rd I/J', '3rd K/L'], ['Best 3rd', 'Best 3rd']
        ];

        // Generate slot labels for Round of 32
        const r32Slots = [];
        for (let i = 0; i < 16; i++) {
            const matchData = knockoutByRound['32強'][i];
            if (matchData) {
                r32Slots.push({
                    teamA: `${matchData.flag_a || ''} ${tTeam(matchData.team_a)}`,
                    teamB: `${matchData.flag_b || ''} ${tTeam(matchData.team_b)}`,
                    winner: matchData.winner,
                    scoreA: matchData.score_a,
                    scoreB: matchData.score_b,
                    status: matchData.status
                });
            } else {
                // Show bracket position labels as placeholders
                const pos = bracketPositions[i] || ['待定', '待定'];
                r32Slots.push({
                    teamA: pos[0],
                    teamB: pos[1],
                    winner: null,
                    scoreA: '',
                    scoreB: '',
                    status: 'upcoming'
                });
            }
        }

        // Build SVG
        let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" style="min-width:${totalW}px;">`;
        svg += `<defs><style>
            .bk-rect { fill: rgba(20,28,58,0.95); stroke: rgba(100,140,255,0.35); stroke-width: 1.2; rx: 6; }
            .bk-rect:hover { stroke: rgba(100,180,255,0.7); }
            .bk-rect-winner { fill: rgba(39,174,96,0.15); stroke: rgba(39,174,96,0.7); stroke-width: 1.5; rx: 6; }
            .bk-rect-final { fill: rgba(30,30,60,0.95); stroke: #f5a623; stroke-width: 2; rx: 8; }
            .bk-team { fill: rgba(255,255,255,0.88); font-size: 11px; font-family: 'Noto Sans TC', sans-serif; }
            .bk-team-winner { fill: #ffffff; font-weight: 700; }
            .bk-score { fill: rgba(245,166,35,0.9); font-size: 11px; font-family: 'Inter', sans-serif; font-weight: 700; text-anchor: end; }
            .bk-line { stroke: rgba(245,166,35,0.45); stroke-width: 1.5; fill: none; }
            .bk-round-label { fill: rgba(255,255,255,0.55); font-size: 12px; font-family: 'Noto Sans TC', sans-serif; font-weight: 700; text-anchor: middle; }
            .bk-trophy { fill: #f5a623; font-size: 14px; font-family: 'Noto Sans TC', sans-serif; font-weight: 900; text-anchor: middle; }
            .bk-divider { stroke: rgba(100,140,255,0.15); stroke-width: 0.5; }
        </style></defs>`;

        // Background gradient
        svg += `<rect width="${totalW}" height="${totalH}" fill="url(#bgGrad)" rx="0"/>`;
        svg += `<defs><linearGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:rgba(10,10,46,0)"/>
            <stop offset="100%" style="stop-color:rgba(10,10,46,0)"/>
        </linearGradient></defs>`;

        const matchPositions = []; // [round][matchIndex] = { x, y, cy }

        for (let r = 0; r < rounds; r++) {
            matchPositions[r] = [];
            const x = padLeft + r * (matchW + connW);
            const numMatches = matchCounts[r];

            // Round label
            svg += `<text x="${x + matchW / 2}" y="${padTop - 12}" class="bk-round-label">${roundLabels[r]}</text>`;

            for (let m = 0; m < numMatches; m++) {
                // Calculate Y position: first round evenly spaced, subsequent rounds centered between their children
                let y;
                if (r === 0) {
                    const spacing = (totalH - padTop - 20) / numMatches;
                    y = padTop + spacing * m + (spacing - matchH) / 2;
                } else {
                    // Center between the two child matches
                    const child1 = matchPositions[r - 1][m * 2];
                    const child2 = matchPositions[r - 1][m * 2 + 1];
                    y = (child1.cy + child2.cy) / 2 - matchH / 2;
                }
                const cy = y + matchH / 2;
                matchPositions[r].push({ x, y, cy });

                // Get match data for this slot
                let matchData = null;
                const roundKey = roundLabels[r].replace(' ', '');
                const roundMap = { '32強': '32強', '16強': '16強', '8強': '8強', '準決賽': '準決賽', '決賽': '決賽' };
                const rKey = roundMap[roundKey] || roundKey;
                if (knockoutByRound[rKey] && knockoutByRound[rKey][m]) {
                    matchData = knockoutByRound[rKey][m];
                }

                const isFinal = r === rounds - 1;
                let teamA = '待定', teamB = '待定', scoreA = '', scoreB = '', winner = null, status = 'upcoming';

                if (r === 0 && r32Slots[m]) {
                    teamA = r32Slots[m].teamA;
                    teamB = r32Slots[m].teamB;
                    winner = r32Slots[m].winner;
                    scoreA = r32Slots[m].scoreA != null ? r32Slots[m].scoreA : '';
                    scoreB = r32Slots[m].scoreB != null ? r32Slots[m].scoreB : '';
                    status = r32Slots[m].status;
                } else if (matchData) {
                    teamA = `${matchData.flag_a || ''} ${tTeam(matchData.team_a)}`;
                    teamB = `${matchData.flag_b || ''} ${tTeam(matchData.team_b)}`;
                    winner = matchData.winner;
                    scoreA = matchData.score_a != null ? matchData.score_a : '';
                    scoreB = matchData.score_b != null ? matchData.score_b : '';
                    status = matchData.status;
                }

                // Determine rect class
                let rectClass = 'bk-rect';
                if (isFinal) rectClass = 'bk-rect-final';

                svg += `<rect x="${x}" y="${y}" width="${matchW}" height="${matchH}" class="${rectClass}" />`;

                // Divider line
                svg += `<line x1="${x}" y1="${y + matchH / 2}" x2="${x + matchW}" y2="${y + matchH / 2}" class="bk-divider"/>`;

                // Team A (top half)
                const teamAClass = (status === 'finished' && winner && teamA.includes(winner)) ? 'bk-team bk-team-winner' : 'bk-team';
                const teamBClass = (status === 'finished' && winner && teamB.includes(winner)) ? 'bk-team bk-team-winner' : 'bk-team';

                svg += `<text x="${x + 8}" y="${y + 18}" class="${teamAClass}">${escSvg(teamA)}</text>`;
                svg += `<text x="${x + 8}" y="${y + matchH - 8}" class="${teamBClass}">${escSvg(teamB)}</text>`;

                // Scores
                if (scoreA !== '' && scoreB !== '') {
                    svg += `<text x="${x + matchW - 10}" y="${y + 18}" class="bk-score">${scoreA}</text>`;
                    svg += `<text x="${x + matchW - 10}" y="${y + matchH - 8}" class="bk-score">${scoreB}</text>`;
                }
            }

            // Draw connector lines to next round
            if (r < rounds - 1) {
                for (let m = 0; m < numMatches; m += 2) {
                    const top = matchPositions[r][m];
                    const bot = matchPositions[r][m + 1];
                    const nextX = top.x + matchW;
                    const midX = nextX + connW / 2;
                    const midY = (top.cy + bot.cy) / 2;

                    svg += `<path d="M${nextX},${top.cy} H${midX} V${midY}" class="bk-line"/>`;
                    svg += `<path d="M${nextX},${bot.cy} H${midX} V${midY}" class="bk-line"/>`;
                    svg += `<path d="M${midX},${midY} H${nextX + connW}" class="bk-line"/>`;
                }
            }
        }

        // Trophy icon after final
        const finalPos = matchPositions[rounds - 1][0];
        svg += `<text x="${finalPos.x + matchW + 30}" y="${finalPos.cy + 5}" class="bk-trophy">🏆</text>`;

        svg += '</svg>';
        wrapper.innerHTML = svg;
    }

    function escSvg(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    async function loadResults() {
        try {
            const res = await fetch(`${API}/api/matches`);
            const matches = await res.json();

            // Group all matches by group_name
            const groups = {};
            matches.forEach(m => {
                if (!m.group_name || m.group_name.includes('強') || m.group_name === '決賽') return;
                const g = m.group_name;
                if (!groups[g]) groups[g] = { teams: new Set(), matches: [] };
                groups[g].teams.add(m.team_a);
                groups[g].teams.add(m.team_b);
                groups[g].matches.push(m);
            });

            const container = document.getElementById('groupStandings');
            if (Object.keys(groups).length === 0) {
                container.innerHTML = '<p style="color: #6c757d; text-align: center; padding: 40px;">尚無賽程資料</p>';
                return;
            }

            container.innerHTML = Object.keys(groups).sort().map(groupName => {
                const group = groups[groupName];
                const teams = [...group.teams].sort();

                // Build result matrix
                const resultMap = {};
                group.matches.forEach(m => {
                    const key = `${m.team_a}_${m.team_b}`;
                    if (m.status === 'finished') {
                        const score = m.winner === 'draw' ? '和' : 
                                      m.winner === m.team_a ? `${m.team_a}勝` : `${m.team_b}勝`;
                        resultMap[key] = { result: score, winner: m.winner, scoreA: m.score_a, scoreB: m.score_b };
                        // Reverse key too
                        resultMap[`${m.team_b}_${m.team_a}`] = { result: score, winner: m.winner, scoreA: m.score_b, scoreB: m.score_a };
                    } else {
                        resultMap[key] = { result: '未賽', winner: null };
                        resultMap[`${m.team_b}_${m.team_a}`] = { result: '未賽', winner: null };
                    }
                });

                // Calculate standings
                const standings = teams.map(team => {
                    let w = 0, d = 0, l = 0, pts = 0;
                    group.matches.forEach(m => {
                        if (m.status !== 'finished') return;
                        if (m.team_a !== team && m.team_b !== team) return;
                        if (m.winner === 'draw') { d++; pts += 1; }
                        else if (m.winner === team) { w++; pts += 3; }
                        else { l++; }
                    });
                    return { team, w, d, l, pts, played: w + d + l };
                }).sort((a, b) => b.pts - a.pts || b.w - a.w);

                return `
                    <div class="group-matrix-card">
                        <div class="group-matrix-header">${groupName}</div>
                        <div class="group-matrix-content">
                            <!-- Standings -->
                            <table class="group-standings-table">
                                <thead>
                                    <tr><th>排名</th><th>隊伍</th><th>賽</th><th>勝</th><th>和</th><th>負</th><th>積分</th></tr>
                                </thead>
                                <tbody>
                                    ${standings.map((s, i) => `
                                        <tr class="${i < 2 ? 'qualify' : ''}">
                                            <td>${i + 1}</td>
                                            <td><strong>${tTeam(s.team)}</strong></td>
                                            <td>${s.played}</td>
                                            <td>${s.w}</td>
                                            <td>${s.d}</td>
                                            <td>${s.l}</td>
                                            <td><strong>${s.pts}</strong></td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                            <!-- Match Results -->
                            <div class="group-match-results">
                                ${group.matches.map(m => {
                                    let resultClass = '';
                                    let resultText = '未賽';
                                    if (m.status === 'finished') {
                                        if (m.winner === 'draw') {
                                            resultClass = 'draw';
                                            resultText = `${m.score_a ?? 0} - ${m.score_b ?? 0}`;
                                        } else if (m.winner === m.team_a) {
                                            resultClass = 'win-a';
                                            resultText = `${m.score_a ?? 0} - ${m.score_b ?? 0}`;
                                        } else {
                                            resultClass = 'win-b';
                                            resultText = `${m.score_a ?? 0} - ${m.score_b ?? 0}`;
                                        }
                                    }
                                    return `
                                        <div class="group-match-row ${resultClass}">
                                            <span class="gm-team-a">${m.flag_a} ${tTeam(m.team_a)}</span>
                                            <span class="gm-result">${resultText}</span>
                                            <span class="gm-team-b">${tTeam(m.team_b)} ${m.flag_b}</span>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (err) {
            console.error('Failed to load results:', err);
        }
    }

    // ===== Load My Bets =====
    async function loadMyBets() {
        if (!currentUser) return;
        try {
            const res = await fetch(`${API}/api/bets/${currentUser}`);
            const bets = await res.json();
            renderMyBets(bets);
        } catch (err) {
            console.error('Failed to load bets:', err);
        }
    }

    function renderMyBets(bets) {
        const container = document.getElementById('myBetsList');
        if (bets.length === 0) {
            container.innerHTML = `<p style="color: #6c757d; text-align: center; padding: 40px;">${t('mybets.noBets')}</p>`;
            return;
        }

        container.innerHTML = bets.map(bet => {
            const resultClass = bet.result;
            let resultHtml = '';
            if (bet.result === 'win') {
                resultHtml = `<div class="bet-result win"><i class="fas fa-check-circle"></i> ${t('mybets.correct')}</div>`;
            } else if (bet.result === 'lose') {
                resultHtml = `<div class="bet-result lose"><i class="fas fa-times-circle"></i> ${t('mybets.wrong')}</div>`;
            } else if (bet.result === 'draw') {
                resultHtml = `<div class="bet-result pending"><i class="fas fa-handshake"></i> ${t('mybets.draw')}</div>`;
            } else {
                resultHtml = `<div class="bet-result pending"><i class="fas fa-clock"></i> ${t('mybets.pending')}</div>`;
            }

            return `
                <div class="bet-record ${resultClass}">
                    <div class="bet-match">${bet.flag_a} ${tTeam(bet.team_a)} vs ${tTeam(bet.team_b)} ${bet.flag_b}</div>
                    <div class="bet-detail">
                        <span class="bet-pick">${t('mybets.prediction').replace('{pick}', tTeam(bet.pick))}</span>
                    </div>
                    ${resultHtml}
                </div>
            `;
        }).join('');
    }

    // ===== Load Leaderboard =====
    async function loadLeaderboard() {
        try {
            const res = await fetch(`${API}/api/leaderboard`);
            const leaders = await res.json();
            renderLeaderboard(leaders);
        } catch (err) {
            console.error('Failed to load leaderboard:', err);
        }
    }

    function renderLeaderboard(leaders) {
        const container = document.getElementById('leaderboardList');
        if (leaders.length === 0) {
            container.innerHTML = `<p style="color: #6c757d; text-align: center; padding: 40px;">${t('leaderboard.noData')}</p>`;
            return;
        }

        container.innerHTML = leaders.map((l, i) => {
            const rankClass = i < 3 ? `rank-${i + 1}` : '';
            return `
                <div class="leaderboard-item ${rankClass}">
                    <span class="rank">${i + 1}</span>
                    <span class="player-name">${l.player_id}</span>
                    <span class="player-score">${t('leaderboard.correct').replace('{wins}', l.wins).replace('{total}', l.total_bets)}</span>
                </div>
            `;
        }).join('');
    }

    // ===== Toast Notification =====
    function showToast(message, type = '') {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // ===== Mini Game: Penalty Kick =====
    const kickBtns = document.querySelectorAll('.kick-btn');
    kickBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!currentUser) {
                loginModal.classList.add('active');
                return;
            }

            const direction = btn.dataset.direction;
            const resultEl = document.getElementById('gameResultText');
            const goalkeeper = document.getElementById('goalkeeper');
            const ball = document.getElementById('gameBall');
            const overlay = document.getElementById('goalOverlay');
            const overlayText = document.getElementById('goalOverlayText');

            // Disable buttons
            kickBtns.forEach(b => b.disabled = true);

            // Reset animations
            goalkeeper.className = 'keeper-character';
            goalkeeper.classList.remove('dive-left', 'dive-center', 'dive-right');
            ball.className = 'game-ball';
            ball.classList.remove('kick-left', 'kick-center', 'kick-right');
            overlay.classList.add('hidden');
            overlay.classList.remove('show');

            try {
                const res = await fetch(`${API}/api/game/kick`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ player_id: currentUser, direction })
                });
                const data = await res.json();

                if (res.status === 429) {
                    // Daily limit reached
                    showToast(data.error, 'error');
                    kickBtns.forEach(b => b.disabled = true);
                    document.getElementById('remainingKicks').textContent = '0';
                    return;
                }

                // Update remaining
                if (data.remaining !== undefined) {
                    document.getElementById('remainingKicks').textContent = data.remaining;
                }

                // Animate ball kick
                setTimeout(() => {
                    ball.classList.add(`kick-${direction}`);
                }, 100);

                // Animate goalkeeper dive
                setTimeout(() => {
                    goalkeeper.classList.add(`dive-${data.keeper_direction}`);
                }, 200);

                // Show result
                setTimeout(() => {
                    overlay.classList.remove('hidden');
                    overlay.classList.add('show');

                    if (data.scored) {
                        overlayText.className = 'goal-result-text goal';
                        overlayText.textContent = '⚽ GOAL!';
                        resultEl.className = 'game-result goal';
                        resultEl.textContent = `🎉 ${t('game.scored')}！${t('game.keeperDived')}${getDirName(data.keeper_direction)}，${t('game.youShot')}${getDirName(data.player_direction)}！${t('game.earned')} ${data.coins_earned} ${t('game.coins')}！`;
                    } else {
                        overlayText.className = 'goal-result-text save';
                        overlayText.textContent = '🧤 SAVE!';
                        resultEl.className = 'game-result miss';
                        resultEl.textContent = `😢 ${t('game.saved')}！${t('game.bothChose')}${getDirName(data.keeper_direction)}，${t('game.tryAgain')}！`;
                    }
                    resultEl.classList.remove('hidden');
                    loadCoins();
                }, 800);

                // Reset after delay
                setTimeout(() => {
                    goalkeeper.className = 'keeper-character';
                    goalkeeper.classList.remove('dive-left', 'dive-center', 'dive-right');
                    ball.className = 'game-ball';
                    ball.classList.remove('kick-left', 'kick-center', 'kick-right');
                    overlay.classList.add('hidden');
                    overlay.classList.remove('show');
                    // Only re-enable if remaining > 0
                    if (data.remaining > 0) {
                        kickBtns.forEach(b => b.disabled = false);
                    }
                }, 3000);

            } catch (err) {
                showToast(t('game.connectionError'), 'error');
                kickBtns.forEach(b => b.disabled = false);
            }
        });
    });

    function getDirName(dir) {
        const dirMap = {
            'left': t('game.left'),
            'center': t('game.center'),
            'right': t('game.right')
        };
        return dirMap[dir] || dir;
    }

    // ===== Daily Login Reward (Hero Button Only) =====
    heroDailyLoginBtn.addEventListener('click', async () => {
        if (!currentUser) {
            loginModal.classList.add('active');
            return;
        }

        try {
            const res = await fetch(`${API}/api/game/daily-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ player_id: currentUser })
            });
            const data = await res.json();

            if (res.ok) {
                showToast(`🎁 ${data.message}`, 'success');
                heroDailyLoginBtn.disabled = true;
                heroDailyLoginBtn.innerHTML = '<span class="daily-icon">✅</span><span class="daily-text"><span class="daily-title">' + t('game.claimed') + '</span></span>';
                loadCoins();
            } else {
                if (data.already_claimed) {
                    heroDailyLoginBtn.disabled = true;
                    heroDailyLoginBtn.innerHTML = '<span class="daily-icon">✅</span><span class="daily-text"><span class="daily-title">' + t('game.claimed') + '</span></span>';
                }
                showToast(data.error || t('rewards.claimFailed'), 'error');
            }
        } catch (err) {
            showToast(t('validation.serverError'), 'error');
        }
    });

    // ===== Load Coins =====
    let coinsLoading = false;
    async function loadCoins() {
        if (!currentUser || coinsLoading) return;
        coinsLoading = true;
        try {
            const res = await fetch(`${API}/api/game/coins/${currentUser}`);
            const data = await res.json();
            const res2 = await fetch(`${API}/api/game/remaining/${currentUser}`);
            const data2 = await res2.json();
            updateGameUI(data.coins, data2.remaining);

            // Check if daily login already claimed today
            try {
                const res3 = await fetch(`${API}/api/game/daily-login-status/${currentUser}`);
                const data3 = await res3.json();
                if (data3.claimed) {
                    heroDailyLoginBtn.disabled = true;
                    heroDailyLoginBtn.innerHTML = '<span class="daily-icon">✅</span><span class="daily-text"><span class="daily-title">' + t('game.claimed') + '</span></span>';
                } else {
                    heroDailyLoginBtn.disabled = false;
                    heroDailyLoginBtn.innerHTML = '<span class="daily-icon">🎁</span><span class="daily-text"><span class="daily-title" data-i18n="hero.dailyLogin">' + t('hero.dailyLogin') + '</span><span class="daily-reward" data-i18n="hero.dailyReward">' + t('hero.dailyReward') + '</span></span>';
                }
            } catch (e) {}
        } catch (err) {}
        coinsLoading = false;
    }

    // ===== Load Rewards =====
    async function loadRewards() {
        try {
            const res = await fetch(`${API}/api/rewards`);
            const rewards = await res.json();
            const container = document.getElementById('rewardsList');

            container.innerHTML = rewards.map(r => `
                <div class="reward-card">
                    <div class="reward-icon">${r.image}</div>
                    <div class="reward-name">${r.name}</div>
                    <div class="reward-cost"><i class="fas fa-coins"></i> ${r.cost} ${t('game.coins')}</div>
                    <button class="btn-claim" data-id="${r.id}" data-cost="${r.cost}" data-name="${r.name}">${t('rewards.claim')}</button>
                </div>
            `).join('');

            // Bind claim buttons
            container.querySelectorAll('.btn-claim').forEach(btn => {
                btn.addEventListener('click', () => claimReward(btn));
            });
        } catch (err) {
            console.error('Failed to load rewards:', err);
        }
    }

    async function claimReward(btn) {
        if (!currentUser) {
            loginModal.classList.add('active');
            return;
        }

        const rewardId = btn.dataset.id;
        const rewardName = btn.dataset.name;

        if (!confirm(t('rewards.confirmClaim').replace('{name}', rewardName))) return;

        try {
            const res = await fetch(`${API}/api/rewards/claim`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ player_id: currentUser, reward_id: parseInt(rewardId) })
            });
            const data = await res.json();

            if (res.ok) {
                showToast(t('rewards.claimSuccess').replace('{name}', data.reward_name), 'success');
                loadCoins();
            } else {
                showToast(data.error || t('rewards.claimFailed'), 'error');
            }
        } catch (err) {
            showToast(t('validation.serverError'), 'error');
        }
    }

    // ===== Init =====
    loadMatches();

    // ===== Language Change Handler =====
    window.addEventListener('languageChanged', () => {
        // Only re-render content in the active tab to improve performance
        const activeTab = document.querySelector('.tab-content.active');
        if (!activeTab) return;
        
        const tabId = activeTab.id;
        
        // Re-render based on active tab
        if (tabId === 'matchesTab' && allMatchesData.length > 0) {
            buildDatePicker(allMatchesData);
            applyFilters();
        } else if (tabId === 'mybetsTab' && currentUser) {
            loadMyBets();
        } else if (tabId === 'leaderboardTab') {
            loadLeaderboard();
        } else if (tabId === 'rewardsTab' && currentUser) {
            loadRewards();
        } else if (tabId === 'resultsTab') {
            loadResults();
            if (svgBracketRendered) {
                svgBracketRendered = false;
                renderSvgBracket();
            }
        }
        // aboutTab doesn't need re-rendering (all static with data-i18n)
    });

    // ===== Scroll to Top =====
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ===== Show/Hide Floating Elements on Scroll =====
    const floatingWidget = document.querySelector('.floating-widget');
    const floatingStrip = document.querySelector('.floating-bottom-strip');
    const heroSection = document.querySelector('.hero-banner');

    function shouldShowWidget() {
        // Only show right-side widget if screen is wide enough (desktop with space)
        // Need at least 1440px to show widget without overlapping content
        return window.innerWidth >= 1440;
    }

    function checkScroll() {
        if (!heroSection) return;
        const heroBottom = heroSection.getBoundingClientRect().bottom;
        const showWidget = shouldShowWidget();

        if (heroBottom < 0) {
            if (floatingWidget) {
                if (showWidget) {
                    floatingWidget.style.display = '';
                    floatingWidget.classList.add('visible');
                } else {
                    floatingWidget.style.display = 'none';
                }
            }
            if (floatingStrip) floatingStrip.classList.add('visible');
        } else {
            if (floatingWidget) floatingWidget.classList.remove('visible');
            if (floatingStrip) floatingStrip.classList.remove('visible');
        }
    }

    window.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);
    checkScroll();
});
