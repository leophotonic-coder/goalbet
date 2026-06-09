// ===== GoalBet Admin Panel =====

const API = '';

document.addEventListener('DOMContentLoaded', () => {
    // ===== Sidebar Navigation =====
    const sidebarLinks = document.querySelectorAll('.sidebar-link[data-section]');
    const sections = document.querySelectorAll('.admin-section');
    const pageTitle = document.getElementById('pageTitle');

    const sectionTitles = {
        dashboard: '總覽',
        matches: '賽程管理',
        players: '玩家管理',
        bets: '預測紀錄',
        coins: '金幣紀錄',
        rewards: '金幣商城',
        'leaderboard-rewards': '排行榜獎勵',
        settings: '系統設定'
    };

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;

            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            sections.forEach(s => s.classList.remove('active'));
            const sectionId = section === 'leaderboard-rewards' ? 'leaderboard-rewardsSection' : `${section}Section`;
            const sectionEl = document.getElementById(sectionId);
            if (sectionEl) sectionEl.classList.add('active');

            pageTitle.textContent = sectionTitles[section] || '';

            if (section === 'dashboard') loadDashboard();
            if (section === 'matches') loadAdminMatches();
            if (section === 'players') loadAdminPlayers();
            if (section === 'bets') loadAdminBets();
            if (section === 'coins') loadAdminCoins();
            if (section === 'rewards') loadRewardsManagement();
            if (section === 'leaderboard-rewards') loadLeaderboardRewards();
        });
    });

    // ===== Add Match Form Toggle =====
    const addMatchBtn = document.getElementById('addMatchBtn');
    const addMatchForm = document.getElementById('addMatchForm');
    const cancelMatchBtn = document.getElementById('cancelMatchBtn');
    const saveMatchBtn = document.getElementById('saveMatchBtn');

    addMatchBtn.addEventListener('click', () => {
        addMatchForm.classList.toggle('hidden');
    });

    cancelMatchBtn.addEventListener('click', () => {
        addMatchForm.classList.add('hidden');
    });

    // ===== Save New Match =====
    saveMatchBtn.addEventListener('click', async () => {
        const teamA = document.getElementById('matchTeamA').value.trim();
        const teamB = document.getElementById('matchTeamB').value.trim();
        const flagA = document.getElementById('matchFlagA').value.trim();
        const flagB = document.getElementById('matchFlagB').value.trim();
        const group = document.getElementById('matchGroup').value;
        const time = document.getElementById('matchTime').value;

        if (!teamA || !teamB || !time) {
            alert('請填寫主隊、客隊和比賽時間');
            return;
        }

        try {
            const res = await fetch(`${API}/api/matches`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    team_a: teamA,
                    team_b: teamB,
                    flag_a: flagA,
                    flag_b: flagB,
                    group_name: group,
                    match_time: time
                })
            });

            if (res.ok) {
                alert('賽程新增成功！');
                addMatchForm.classList.add('hidden');
                loadAdminMatches();
            }
        } catch (err) {
            alert('新增失敗');
        }
    });

    // ===== Load Dashboard =====
    async function loadDashboard() {
        try {
            const res = await fetch(`${API}/api/stats`);
            const stats = await res.json();
            document.getElementById('statPlayers').textContent = stats.total_players.toLocaleString();
            document.getElementById('statMatches').textContent = stats.active_matches;
            document.getElementById('statBets').textContent = stats.total_bets.toLocaleString();
            document.getElementById('statWinRate').textContent = stats.avg_win_rate;
            document.getElementById('statTotalPool').textContent = stats.total_pool.toLocaleString();
            document.getElementById('statRevenue').textContent = stats.platform_revenue.toLocaleString();
            document.getElementById('statCoins').textContent = stats.total_coins.toLocaleString();
            document.getElementById('statHotGames').textContent = stats.hot_games;
            document.getElementById('statTodayPlayers').textContent = stats.today_new_players;
            document.getElementById('statTodayBets').textContent = stats.today_bets;
            document.getElementById('statTodayPool').textContent = stats.today_pool.toLocaleString();
            document.getElementById('statFinished').textContent = stats.finished_matches;
            document.getElementById('statTopMatch').textContent = stats.top_match;
        } catch (err) {
            console.error('Failed to load stats:', err);
        }

        try {
            const res = await fetch(`${API}/api/bets/all`);
            const bets = await res.json();
            const recentList = document.getElementById('recentActivity');
            recentList.innerHTML = bets.slice(0, 8).map(b => `
                <div class="activity-item">
                    <span class="activity-user">${b.player_id}</span>
                    <span class="activity-action">押 ${b.pick} ${b.amount || 0}幣 (${b.team_a} vs ${b.team_b})</span>
                    <span class="activity-time">${b.created_at}</span>
                </div>
            `).join('') || '<p style="color:#999">暫無活動</p>';
        } catch (err) {}

        // Load charts
        loadCharts();
    }

    async function loadCharts() {
        try {
            const res = await fetch(`${API}/api/stats/charts`);
            const data = await res.json();

            // Daily Pool Chart (Line)
            const ctxPool = document.getElementById('chartDailyPool').getContext('2d');
            if (window.chartDailyPoolInstance) window.chartDailyPoolInstance.destroy();
            window.chartDailyPoolInstance = new Chart(ctxPool, {
                type: 'line',
                data: {
                    labels: data.daily_pool.map(d => d.day.substring(5)),
                    datasets: [{
                        label: '押注金額',
                        data: data.daily_pool.map(d => d.total),
                        borderColor: '#e94560',
                        backgroundColor: 'rgba(233, 69, 96, 0.1)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointBackgroundColor: '#e94560',
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                        x: { grid: { display: false } }
                    }
                }
            });

            // Match Pool Chart (Doughnut)
            const ctxMatch = document.getElementById('chartMatchPool').getContext('2d');
            if (window.chartMatchPoolInstance) window.chartMatchPoolInstance.destroy();
            const colors = ['#e94560', '#3498db', '#27ae60', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#34495e'];
            window.chartMatchPoolInstance = new Chart(ctxMatch, {
                type: 'doughnut',
                data: {
                    labels: data.match_pools.map(m => m.name),
                    datasets: [{
                        data: data.match_pools.map(m => m.pool),
                        backgroundColor: colors,
                        borderWidth: 2,
                        borderColor: '#fff',
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'right', labels: { font: { size: 11 }, boxWidth: 12 } }
                    }
                }
            });

            // Daily Players Chart (Bar)
            const ctxPlayers = document.getElementById('chartDailyPlayers').getContext('2d');
            if (window.chartDailyPlayersInstance) window.chartDailyPlayersInstance.destroy();
            window.chartDailyPlayersInstance = new Chart(ctxPlayers, {
                type: 'bar',
                data: {
                    labels: data.daily_players.map(d => d.day.substring(5)),
                    datasets: [{
                        label: '新增玩家',
                        data: data.daily_players.map(d => d.count),
                        backgroundColor: 'rgba(52, 152, 219, 0.7)',
                        borderColor: '#3498db',
                        borderWidth: 1,
                        borderRadius: 4,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'rgba(0,0,0,0.05)' } },
                        x: { grid: { display: false } }
                    }
                }
            });

            // Results Chart (Pie)
            const ctxResults = document.getElementById('chartResults').getContext('2d');
            if (window.chartResultsInstance) window.chartResultsInstance.destroy();
            window.chartResultsInstance = new Chart(ctxResults, {
                type: 'pie',
                data: {
                    labels: ['正確', '錯誤', '等待中'],
                    datasets: [{
                        data: [data.results.win || 0, data.results.lose || 0, data.results.pending || 0],
                        backgroundColor: ['#27ae60', '#e74c3c', '#f39c12'],
                        borderWidth: 2,
                        borderColor: '#fff',
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'bottom', labels: { font: { size: 12 }, padding: 16 } }
                    }
                }
            });
        } catch (err) {
            console.error('Failed to load charts:', err);
        }
    }

    // ===== Load Admin Matches =====
    async function loadAdminMatches() {
        try {
            const res = await fetch(`${API}/api/matches?all=1`);
            const matches = await res.json();
            const tbody = document.getElementById('matchesTableBody');
            tbody.innerHTML = matches.map(m => {
                const statusBadge = {
                    'live': '<span class="status-badge live">進行中</span>',
                    'upcoming': '<span class="status-badge upcoming">即將開始</span>',
                    'finished': '<span class="status-badge finished">已結束</span>',
                    'hidden': '<span class="status-badge" style="background:#eee;color:#999">已隱藏</span>'
                }[m.status] || `<span class="status-badge">${m.status}</span>`;

                const winnerDisplay = m.winner || '--';
                const timeDisplay = m.match_time.replace('T', ' ');
                const hotChecked = m.is_hot ? 'checked' : '';
                const hotLabel = m.is_hot ? '🔥' : '';

                return `
                    <tr class="coin-player-row" style="cursor:pointer">
                        <td>
                            <input type="checkbox" class="hot-toggle" data-id="${m.id}" ${hotChecked} title="設為 Hot Game">
                        </td>
                        <td><a href="#" class="player-link match-enter-detail" data-id="${m.id}"><strong>${hotLabel} ${m.flag_a} ${m.team_a} vs ${m.team_b} ${m.flag_b}</strong></a></td>
                        <td>${m.group_name}</td>
                        <td>${timeDisplay}</td>
                        <td class="match-pool-cell" data-id="${m.id}">--</td>
                        <td>${statusBadge}</td>
                        <td>${winnerDisplay}</td>
                    </tr>
                `;
            }).join('');

            // Load pool for each match
            matches.forEach(m => {
                fetch(`${API}/api/matches/${m.id}/count`).then(r => r.json()).then(data => {
                    const cell = document.querySelector(`.match-pool-cell[data-id="${m.id}"]`);
                    if (cell) cell.textContent = `${data.total_pool.toLocaleString()} (${data.count}人)`;
                });
            });

            // Bind click to enter detail
            document.querySelectorAll('.match-enter-detail').forEach(el => {
                el.addEventListener('click', (e) => {
                    e.preventDefault();
                    showMatchDetail(parseInt(el.dataset.id));
                });
            });

            // Bind hot toggle
            document.querySelectorAll('.hot-toggle').forEach(cb => {
                cb.addEventListener('change', async (e) => {
                    e.stopPropagation();
                    const matchId = cb.dataset.id;
                    await fetch(`${API}/api/matches/${matchId}/hot`, { method: 'POST' });
                    loadAdminMatches();
                });
            });
        } catch (err) {
            console.error('Failed to load matches:', err);
        }
    }

    // ===== Match Detail View =====
    let currentDetailMatch = null;
    let matchDetailPage = 1;
    const MATCH_PAGE_SIZE = 20;

    async function showMatchDetail(matchId) {
        document.getElementById('matchesListView').classList.add('hidden');
        document.getElementById('matchesDetailView').classList.remove('hidden');
        matchDetailPage = 1;

        try {
            const res = await fetch(`${API}/api/matches/${matchId}/detail`);
            const data = await res.json();
            currentDetailMatch = data;

            const m = data.match;
            document.getElementById('matchesDetailTitle').textContent = `${m.team_a} vs ${m.team_b}`;

            const distributable = Math.floor(data.total_pool * 0.95);

            // Summary cards
            document.getElementById('matchDetailSummary').innerHTML = `
                <div class="summary-card blue">
                    <span class="summary-value">${data.bets.length}</span>
                    <span class="summary-label">下注人數</span>
                </div>
                <div class="summary-card green">
                    <span class="summary-value">${data.total_pool.toLocaleString()}</span>
                    <span class="summary-label">彩池總額</span>
                </div>
                <div class="summary-card" style="border-left:3px solid #e94560">
                    <span class="summary-value">${data.pool_a.toLocaleString()}</span>
                    <span class="summary-label">${m.team_a} 押注</span>
                </div>
                <div class="summary-card" style="border-left:3px solid #3498db">
                    <span class="summary-value">${data.pool_b.toLocaleString()}</span>
                    <span class="summary-label">${m.team_b} 押注</span>
                </div>
                <div class="summary-card orange">
                    <span class="summary-value">${distributable.toLocaleString()}</span>
                    <span class="summary-label">可分配獎金 (95%)</span>
                </div>
            `;

            renderMatchDetailBets();

            // Update button states
            const settleBtn = document.getElementById('matchSettleBtn');
            if (m.status === 'finished') {
                settleBtn.disabled = true;
                settleBtn.textContent = `✅ 已結算 (勝：${m.winner})`;
            } else {
                settleBtn.disabled = false;
                settleBtn.innerHTML = '<i class="fas fa-trophy"></i> 設定勝隊並結算';
            }
        } catch (err) {
            console.error('Failed to load match detail:', err);
        }
    }

    function renderMatchDetailBets() {
        if (!currentDetailMatch) return;
        const data = currentDetailMatch;
        const m = data.match;
        const distributable = Math.floor(data.total_pool * 0.95);

        // Pagination
        const totalPages = Math.ceil(data.bets.length / MATCH_PAGE_SIZE);
        const start = (matchDetailPage - 1) * MATCH_PAGE_SIZE;
        const end = start + MATCH_PAGE_SIZE;
        const pageBets = data.bets.slice(start, end);

        const tbody = document.getElementById('matchDetailBetsBody');
        tbody.innerHTML = pageBets.map((b, i) => {
            const winnerPool = b.pick === m.team_a ? data.pool_a : data.pool_b;
            const expectedPayout = winnerPool > 0 ? Math.floor(distributable * b.amount / winnerPool) : 0;
            const resultBadge = {
                'win': '<span class="status-badge win">✓ 贏</span>',
                'lose': '<span class="status-badge lose">✗ 輸</span>',
                'pending': '<span class="status-badge pending">等待中</span>'
            }[b.result];
            const pickColor = b.pick === m.team_a ? '#e94560' : '#3498db';

            return `
                <tr>
                    <td><strong>${b.player_id}</strong></td>
                    <td style="color:${pickColor}; font-weight:700">${b.pick}</td>
                    <td><strong>${b.amount}</strong> 金幣</td>
                    <td style="color:#27ae60; font-weight:700">≈ ${expectedPayout} 金幣</td>
                    <td>${resultBadge}</td>
                    <td>${b.created_at}</td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="6" style="text-align:center">尚無人下注</td></tr>';

        // Render pagination
        const paginationEl = document.getElementById('matchDetailPagination');
        if (totalPages <= 1) {
            paginationEl.innerHTML = '';
            return;
        }

        let paginationHtml = `<button ${matchDetailPage === 1 ? 'disabled' : ''} data-page="${matchDetailPage - 1}">‹ 上一頁</button>`;
        for (let p = 1; p <= totalPages; p++) {
            paginationHtml += `<button class="${p === matchDetailPage ? 'active' : ''}" data-page="${p}">${p}</button>`;
        }
        paginationHtml += `<button ${matchDetailPage === totalPages ? 'disabled' : ''} data-page="${matchDetailPage + 1}">下一頁 ›</button>`;
        paginationEl.innerHTML = paginationHtml;

        paginationEl.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (page >= 1 && page <= totalPages) {
                    matchDetailPage = page;
                    renderMatchDetailBets();
                }
            });
        });
    }

    // Export match bets
    document.getElementById('exportMatchBetsBtn').addEventListener('click', () => {
        if (!currentDetailMatch || currentDetailMatch.bets.length === 0) {
            alert('無資料可匯出');
            return;
        }
        const m = currentDetailMatch.match;
        const distributable = Math.floor(currentDetailMatch.total_pool * 0.95);

        const BOM = '\uFEFF';
        const headers = ['玩家', '押注隊伍', '押注金額', '預期獲得', '結果', '時間'];
        const rows = currentDetailMatch.bets.map(b => {
            const winnerPool = b.pick === m.team_a ? currentDetailMatch.pool_a : currentDetailMatch.pool_b;
            const expectedPayout = winnerPool > 0 ? Math.floor(distributable * b.amount / winnerPool) : 0;
            const resultText = { 'win': '贏', 'lose': '輸', 'pending': '等待中' }[b.result];
            return [b.player_id, b.pick, b.amount, expectedPayout, resultText, b.created_at];
        });

        const csv = BOM + [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `GoalBet_${m.team_a}_vs_${m.team_b}_下注明細.csv`;
        a.click();
        URL.revokeObjectURL(url);
    });

    // Back button
    document.getElementById('matchesBackBtn').addEventListener('click', () => {
        document.getElementById('matchesDetailView').classList.add('hidden');
        document.getElementById('matchesListView').classList.remove('hidden');
        loadAdminMatches();
    });

    // Settle match
    document.getElementById('matchSettleBtn').addEventListener('click', async () => {
        if (!currentDetailMatch) return;
        const m = currentDetailMatch.match;

        const winner = prompt(`結算比賽：${m.team_a} vs ${m.team_b}\n\n請輸入勝隊名稱：\n1. ${m.team_a}\n2. ${m.team_b}`);
        if (!winner) return;
        if (winner !== m.team_a && winner !== m.team_b) {
            alert(`請輸入正確的隊伍名稱：${m.team_a} 或 ${m.team_b}`);
            return;
        }

        if (!confirm(`確認結算？\n\n勝隊：${winner}\n彩池：${currentDetailMatch.total_pool} 金幣\n\n⚠️ 結算後無法撤銷！`)) return;

        try {
            const res = await fetch(`${API}/api/matches/${m.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'finished', winner: winner })
            });
            if (res.ok) {
                alert(`✅ 結算完成！勝隊：${winner}\n獎金已自動分配給贏家。`);
                showMatchDetail(m.id);
            }
        } catch (err) {
            alert('結算失敗');
        }
    });

    // Hide match (soft delete)
    document.getElementById('matchHideBtn').addEventListener('click', async () => {
        if (!currentDetailMatch) return;
        const m = currentDetailMatch.match;
        if (!confirm(`確定要隱藏「${m.team_a} vs ${m.team_b}」嗎？\n\n隱藏後前台不會顯示，但資料仍保留在資料庫中。`)) return;

        try {
            const res = await fetch(`${API}/api/matches/${m.id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ permanent: false })
            });
            if (res.ok) {
                alert('✅ 已隱藏此賽程');
                document.getElementById('matchesDetailView').classList.add('hidden');
                document.getElementById('matchesListView').classList.remove('hidden');
                loadAdminMatches();
            }
        } catch (err) {
            alert('操作失敗');
        }
    });

    // Permanent delete
    document.getElementById('matchDeleteBtn').addEventListener('click', async () => {
        if (!currentDetailMatch) return;
        const m = currentDetailMatch.match;

        if (!confirm(`⚠️ 永久刪除「${m.team_a} vs ${m.team_b}」？\n\n此操作不可恢復！所有相關下注紀錄也會一併刪除。\n\n確定要繼續嗎？`)) return;

        const password = prompt('請輸入管理員密碼以確認刪除：');
        if (!password) return;

        try {
            const res = await fetch(`${API}/api/matches/${m.id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ permanent: true, password: password })
            });
            const data = await res.json();

            if (res.ok) {
                alert('✅ 已永久刪除此賽程');
                document.getElementById('matchesDetailView').classList.add('hidden');
                document.getElementById('matchesListView').classList.remove('hidden');
                loadAdminMatches();
            } else {
                alert(data.error || '刪除失敗');
            }
        } catch (err) {
            alert('操作失敗');
        }
    });

    // ===== Load Admin Players =====
    let allPlayers = [];

    async function loadAdminPlayers() {
        try {
            const res = await fetch(`${API}/api/players`);
            allPlayers = await res.json();
            renderPlayers(allPlayers);
        } catch (err) {
            console.error('Failed to load players:', err);
        }
    }

    function renderPlayers(players) {
        const tbody = document.getElementById('playersTableBody');
        tbody.innerHTML = players.map(p => {
            const statusBadge = p.is_active
                ? '<span class="status-badge win">正常</span>'
                : '<span class="status-badge lose">停權</span>';
            const countryDisplay = p.country
                ? `<span title="${p.last_ip}">${p.country}</span>`
                : (p.last_ip ? `<span style="color:#999" title="${p.last_ip}">${p.last_ip}</span>` : '<span style="color:#ccc">--</span>');
            return `
                <tr class="coin-player-row" data-id="${p.player_id}">
                    <td><a href="#" class="player-link player-enter-detail" data-id="${p.player_id}">${p.player_id}</a></td>
                    <td>${p.total_bets}</td>
                    <td>${p.wins}</td>
                    <td>${p.win_rate}</td>
                    <td>${p.coins || 0}</td>
                    <td>${countryDisplay}</td>
                    <td>${statusBadge}</td>
                    <td>${p.created_at}</td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="8" style="text-align:center">暫無玩家</td></tr>';

        // Bind click to enter detail
        document.querySelectorAll('.player-enter-detail').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                showPlayerDetail(el.dataset.id);
            });
        });
    }

    // Player Search
    document.getElementById('playerSearch').addEventListener('input', () => {
        const keyword = document.getElementById('playerSearch').value.trim().toLowerCase();
        if (!keyword) {
            renderPlayers(allPlayers);
        } else {
            renderPlayers(allPlayers.filter(p => p.player_id.toLowerCase().includes(keyword)));
        }
    });

    // Player Sort
    let playerSortField = '';
    let playerSortAsc = true;

    document.querySelectorAll('#playersSection .sortable').forEach(th => {
        th.style.cursor = 'pointer';
        th.addEventListener('click', () => {
            const field = th.dataset.sort;
            if (playerSortField === field) {
                playerSortAsc = !playerSortAsc;
            } else {
                playerSortField = field;
                playerSortAsc = true;
            }

            // Update icons
            document.querySelectorAll('#playersSection .sortable i').forEach(i => i.className = 'fas fa-sort');
            th.querySelector('i').className = playerSortAsc ? 'fas fa-sort-up' : 'fas fa-sort-down';

            // Sort
            const keyword = document.getElementById('playerSearch').value.trim().toLowerCase();
            let list = keyword ? allPlayers.filter(p => p.player_id.toLowerCase().includes(keyword)) : [...allPlayers];

            list.sort((a, b) => {
                let valA = a[field];
                let valB = b[field];

                if (field === 'win_rate') {
                    valA = parseInt(valA) || 0;
                    valB = parseInt(valB) || 0;
                }
                if (typeof valA === 'number' && typeof valB === 'number') {
                    return playerSortAsc ? valA - valB : valB - valA;
                }
                valA = String(valA || '');
                valB = String(valB || '');
                return playerSortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
            });

            renderPlayers(list);
        });
    });

    // Export all players
    document.getElementById('exportAllPlayersBtn').addEventListener('click', () => {
        if (allPlayers.length === 0) { alert('沒有玩家資料'); return; }
        const BOM = '\uFEFF';
        const headers = ['玩家 ID', '總預測數', '正確數', '勝率', '金幣', '註冊時間'];
        const rows = allPlayers.map(p => [p.player_id, p.total_bets, p.wins, p.win_rate, p.coins || 0, p.created_at]);
        const csv = BOM + [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'GoalBet_全部玩家.csv'; a.click();
        URL.revokeObjectURL(url);
    });

    // ===== Player Detail View =====
    let currentDetailPlayer = '';

    async function showPlayerDetail(playerId) {
        currentDetailPlayer = playerId;
        document.getElementById('playersListView').classList.add('hidden');
        document.getElementById('playersDetailView').classList.remove('hidden');

        // Find player info for country/IP display
        const playerInfo = allPlayers.find(p => p.player_id === playerId);
        const countryInfo = playerInfo && playerInfo.country ? ` | 🌍 ${playerInfo.country}` : (playerInfo && playerInfo.last_ip ? ` | IP: ${playerInfo.last_ip}` : '');
        document.getElementById('playersDetailTitle').textContent = `玩家：${playerId}${countryInfo}`;

        // Reset to first tab
        document.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.detail-tab-content').forEach(t => t.classList.remove('active'));
        document.querySelector('.detail-tab[data-ptab="bets"]').classList.add('active');
        document.getElementById('pDetailBetsTab').classList.add('active');

        // Load bets
        loadPlayerDetailBets(playerId);
        // Load account status
        loadPlayerDetailAccount(playerId);
    }

    // Detail tab switching
    document.querySelectorAll('.detail-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.detail-tab-content').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const target = tab.dataset.ptab;
            document.getElementById(`pDetail${target.charAt(0).toUpperCase() + target.slice(1)}Tab`).classList.add('active');

            if (target === 'coins') loadPlayerDetailCoins(currentDetailPlayer);
            if (target === 'account') loadPlayerDetailAccount(currentDetailPlayer);
        });
    });

    // Back button
    document.getElementById('playersBackBtn').addEventListener('click', () => {
        document.getElementById('playersDetailView').classList.add('hidden');
        document.getElementById('playersListView').classList.remove('hidden');
        loadAdminPlayers(); // Refresh list
    });

    // Load player bets
    async function loadPlayerDetailBets(playerId) {
        try {
            const res = await fetch(`${API}/api/bets/${playerId}`);
            const bets = await res.json();
            const tbody = document.getElementById('pDetailBetsBody');
            tbody.innerHTML = bets.map((b, i) => {
                const resultBadge = { 'win': '<span class="status-badge win">✓ 正確</span>', 'lose': '<span class="status-badge lose">✗ 錯誤</span>', 'pending': '<span class="status-badge pending">等待中</span>' }[b.result];
                return `<tr><td>${i+1}</td><td>${b.flag_a} ${b.team_a} vs ${b.team_b} ${b.flag_b}</td><td>${b.pick} 勝</td><td>${resultBadge}</td><td>${b.created_at}</td></tr>`;
            }).join('') || '<tr><td colspan="5" style="text-align:center">無預測紀錄</td></tr>';
        } catch (err) {}
    }

    // Load player coins
    async function loadPlayerDetailCoins(playerId) {
        try {
            const res = await fetch(`${API}/api/game/coin-logs`);
            const allLogs = await res.json();
            const playerLogs = allLogs.filter(l => l.player_id === playerId);

            // Load matches for name lookup
            const matchRes = await fetch(`${API}/api/matches?all=1`);
            const matches = await matchRes.json();
            const matchMap = {};
            matches.forEach(m => { matchMap[m.id] = m; });

            const totalEarned = playerLogs.reduce((s, l) => s + (l.amount > 0 ? l.amount : 0), 0);
            const totalSpent = playerLogs.reduce((s, l) => s + (l.amount < 0 ? Math.abs(l.amount) : 0), 0);
            const games = playerLogs.filter(l => l.reason.includes('射門')).length;

            document.getElementById('pDetailCoinsSummary').innerHTML = `
                <div class="summary-card green"><span class="summary-value">+${totalEarned}</span><span class="summary-label">累計獲得</span></div>
                <div class="summary-card orange"><span class="summary-value">-${totalSpent}</span><span class="summary-label">累計消耗</span></div>
                <div class="summary-card blue"><span class="summary-value">${games}</span><span class="summary-label">射門次數</span></div>
            `;

            const tbody = document.getElementById('pDetailCoinsBody');
            tbody.innerHTML = playerLogs.map((l, i) => {
                const style = l.amount > 0 ? 'color:#27ae60;font-weight:700' : l.amount < 0 ? 'color:#e74c3c;font-weight:700' : 'color:#999';
                const text = l.amount > 0 ? `+${l.amount}` : `${l.amount}`;
                // Replace "比賽 #XX" with match name + link
                let reasonHtml = l.reason;
                const matchIdMatch = l.reason.match(/比賽 #(\d+)/);
                if (matchIdMatch) {
                    const mid = parseInt(matchIdMatch[1]);
                    const m = matchMap[mid];
                    if (m) {
                        const matchName = `${m.team_a} vs ${m.team_b}`;
                        reasonHtml = l.reason.replace(
                            `比賽 #${mid}`,
                            `<a href="#" class="player-link coin-match-link" data-match-id="${mid}">${matchName}</a>`
                        );
                    }
                }
                return `<tr><td>${i+1}</td><td style="${style}">${text}</td><td>${reasonHtml}</td><td>${l.created_at}</td></tr>`;
            }).join('') || '<tr><td colspan="4" style="text-align:center">無金幣紀錄</td></tr>';

            // Bind match links
            document.querySelectorAll('.coin-match-link').forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const matchId = parseInt(link.dataset.matchId);
                    // Switch to matches section and show detail
                    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
                    document.querySelector('.sidebar-link[data-section="matches"]').classList.add('active');
                    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
                    document.getElementById('matchesSection').classList.add('active');
                    document.getElementById('pageTitle').textContent = '賽程管理';
                    showMatchDetail(matchId);
                });
            });
        } catch (err) {}
    }

    // Load player account status
    async function loadPlayerDetailAccount(playerId) {
        try {
            const res = await fetch(`${API}/api/players/${playerId}/status`);
            const data = await res.json();

            const toggleBtn = document.getElementById('pDetailToggleBtn');
            if (data.is_active) {
                toggleBtn.textContent = '🟢 正常 — 點擊停權';
                toggleBtn.className = 'btn-danger';
                toggleBtn.dataset.active = '1';
            } else {
                toggleBtn.textContent = '🔴 已停權 — 點擊啟用';
                toggleBtn.className = 'btn-success';
                toggleBtn.dataset.active = '0';
            }

            const pwStatus = document.getElementById('pDetailPwStatus');
            pwStatus.innerHTML = data.has_password ? '🔒 已設定' : '⚠️ 未設定';
            pwStatus.style.color = data.has_password ? '#27ae60' : '#f39c12';
        } catch (err) {}
    }

    // Toggle player status
    document.getElementById('pDetailToggleBtn').addEventListener('click', async () => {
        const btn = document.getElementById('pDetailToggleBtn');
        const isActive = btn.dataset.active === '1';
        const action = isActive ? '停權' : '啟用';
        if (!confirm(`確定要${action}玩家 ${currentDetailPlayer} 嗎？`)) return;
        await fetch(`${API}/api/players/${currentDetailPlayer}/toggle`, { method: 'POST' });
        alert(`✅ 已${action}玩家 ${currentDetailPlayer}`);
        loadPlayerDetailAccount(currentDetailPlayer);
    });

    // Reset kicks
    document.getElementById('pDetailResetKickBtn').addEventListener('click', async () => {
        if (!confirm(`確定要重置玩家 ${currentDetailPlayer} 的今日射門次數嗎？`)) return;
        await fetch(`${API}/api/game/reset-kicks`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ player_id: currentDetailPlayer })
        });
        alert('✅ 已重置');
    });

    // Grant extra kicks
    document.getElementById('pDetailGrantBtn').addEventListener('click', async () => {
        const extra = parseInt(document.getElementById('pDetailExtraKicks').value) || 0;
        if (extra <= 0) { alert('請輸入有效次數'); return; }
        if (!confirm(`確定要給予玩家 ${currentDetailPlayer} 額外 ${extra} 次嗎？`)) return;
        const res = await fetch(`${API}/api/game/grant-kicks`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ player_id: currentDetailPlayer, extra })
        });
        const data = await res.json();
        if (res.ok) alert(`✅ 已給予，剩餘 ${data.remaining} 次`);
    });

    // Reset password
    document.getElementById('pDetailResetPwBtn').addEventListener('click', async () => {
        const newPw = document.getElementById('pDetailNewPw').value.trim();
        const action = newPw ? `重設密碼為「${newPw}」` : '清除密碼';
        if (!confirm(`確定要對玩家 ${currentDetailPlayer} ${action} 嗎？`)) return;
        await fetch(`${API}/api/players/${currentDetailPlayer}/reset-password`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ new_password: newPw || null })
        });
        alert(`✅ 密碼已${newPw ? '重設' : '清除'}`);
        document.getElementById('pDetailNewPw').value = '';
        loadPlayerDetailAccount(currentDetailPlayer);
    });

    // Export player data
    document.getElementById('exportPlayerDataBtn').addEventListener('click', async () => {
        try {
            const res = await fetch(`${API}/api/bets/${currentDetailPlayer}`);
            const bets = await res.json();
            if (bets.length === 0) { alert('無資料'); return; }
            const BOM = '\uFEFF';
            const headers = ['比賽', '預測', '結果', '時間'];
            const rows = bets.map(b => [`${b.team_a} vs ${b.team_b}`, `${b.pick} 勝`, b.result, b.created_at]);
            const csv = BOM + [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = `GoalBet_${currentDetailPlayer}.csv`; a.click();
            URL.revokeObjectURL(url);
        } catch (err) { alert('匯出失敗'); }
    });

    // ===== Load Admin Bets =====
    let allBets = [];

    async function loadAdminBets() {
        try {
            const res = await fetch(`${API}/api/bets/all`);
            allBets = await res.json();

            // Populate match filter dropdown
            const matchSelect = document.getElementById('betsMatchFilter');
            const pickSelect = document.getElementById('betsPickFilter');
            const matchSet = new Set();
            const pickSet = new Set();

            allBets.forEach(b => {
                matchSet.add(`${b.team_a} vs ${b.team_b}`);
                pickSet.add(b.pick);
            });

            matchSelect.innerHTML = '<option value="">全部比賽</option>' +
                [...matchSet].map(m => `<option value="${m}">${m}</option>`).join('');
            pickSelect.innerHTML = '<option value="">全部</option>' +
                [...pickSet].map(p => `<option value="${p}">${p}</option>`).join('');

            renderBets(allBets);
        } catch (err) {
            console.error('Failed to load bets:', err);
        }
    }

    function renderBets(bets) {
        const tbody = document.getElementById('betsTableBody');
        const countEl = document.getElementById('betsCount');
        const summaryBar = document.getElementById('betsSummaryBar');

        if (bets.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">無符合條件的紀錄</td></tr>';
            countEl.textContent = '共 0 筆紀錄';
            summaryBar.classList.add('hidden');
            return;
        }

        // Show summary bar
        summaryBar.classList.remove('hidden');
        const totalPool = bets.reduce((s, b) => s + (b.amount || 0), 0);
        document.getElementById('betsSummaryCount').textContent = bets.length;
        document.getElementById('betsSummaryPool').textContent = totalPool.toLocaleString();

        // Calculate pool by pick (group by team)
        const pickPools = {};
        bets.forEach(b => {
            if (!pickPools[b.pick]) pickPools[b.pick] = 0;
            pickPools[b.pick] += (b.amount || 0);
        });

        const picks = Object.keys(pickPools);
        if (picks.length === 2) {
            const pctA = totalPool > 0 ? Math.round(pickPools[picks[0]] / totalPool * 100) : 50;
            const pctB = 100 - pctA;
            document.getElementById('betsSummaryBarA').style.width = `${pctA}%`;
            document.getElementById('betsSummaryBarA').querySelector('span').textContent = `${picks[0]} ${pctA}%`;
            document.getElementById('betsSummaryBarB').style.width = `${pctB}%`;
            document.getElementById('betsSummaryBarB').querySelector('span').textContent = `${picks[1]} ${pctB}%`;
        } else if (picks.length === 1) {
            document.getElementById('betsSummaryBarA').style.width = '100%';
            document.getElementById('betsSummaryBarA').querySelector('span').textContent = `${picks[0]} 100%`;
            document.getElementById('betsSummaryBarB').style.width = '0%';
            document.getElementById('betsSummaryBarB').querySelector('span').textContent = '';
        } else {
            summaryBar.classList.add('hidden');
        }

        tbody.innerHTML = bets.map(b => {
            const resultBadge = {
                'win': '<span class="status-badge win">✓ 正確</span>',
                'lose': '<span class="status-badge lose">✗ 錯誤</span>',
                'pending': '<span class="status-badge pending">等待中</span>'
            }[b.result];

            return `
                <tr>
                    <td><strong>${b.player_id}</strong></td>
                    <td>${b.team_a} vs ${b.team_b}</td>
                    <td style="font-weight:700">${b.pick} 勝</td>
                    <td>${b.amount || 0} 金幣</td>
                    <td>${resultBadge}</td>
                    <td>${b.created_at}</td>
                </tr>
            `;
        }).join('');

        countEl.textContent = `共 ${bets.length} 筆紀錄，彩池 ${totalPool.toLocaleString()} 金幣`;
    }

    // Bets Filter
    document.getElementById('betsFilterBtn').addEventListener('click', () => {
        filterBets();
    });

    document.getElementById('betsResetBtn').addEventListener('click', () => {
        document.getElementById('betsDateFrom').value = '';
        document.getElementById('betsDateTo').value = '';
        document.getElementById('betsPlayerFilter').value = '';
        document.getElementById('betsMatchFilter').value = '';
        document.getElementById('betsPickFilter').value = '';
        document.getElementById('betsResultFilter').value = '';
        renderBets(allBets);
    });

    function filterBets() {
        const dateFrom = document.getElementById('betsDateFrom').value;
        const dateTo = document.getElementById('betsDateTo').value;
        const playerKeyword = document.getElementById('betsPlayerFilter').value.trim().toLowerCase();
        const matchFilter = document.getElementById('betsMatchFilter').value;
        const pickFilter = document.getElementById('betsPickFilter').value;
        const resultFilter = document.getElementById('betsResultFilter').value;

        let filtered = [...allBets];

        if (dateFrom) filtered = filtered.filter(b => b.created_at >= dateFrom);
        if (dateTo) filtered = filtered.filter(b => b.created_at <= dateTo + ' 23:59:59');
        if (playerKeyword) filtered = filtered.filter(b => b.player_id.toLowerCase().includes(playerKeyword));
        if (matchFilter) filtered = filtered.filter(b => `${b.team_a} vs ${b.team_b}` === matchFilter);
        if (pickFilter) filtered = filtered.filter(b => b.pick === pickFilter);
        if (resultFilter) filtered = filtered.filter(b => b.result === resultFilter);

        renderBets(filtered);
    }

    // Export Filtered Bets
    document.getElementById('exportBetsBtn').addEventListener('click', () => {
        const dateFrom = document.getElementById('betsDateFrom').value;
        const dateTo = document.getElementById('betsDateTo').value;
        const playerKeyword = document.getElementById('betsPlayerFilter').value.trim().toLowerCase();
        const matchFilter = document.getElementById('betsMatchFilter').value;
        const pickFilter = document.getElementById('betsPickFilter').value;
        const resultFilter = document.getElementById('betsResultFilter').value;

        let filtered = [...allBets];
        if (dateFrom) filtered = filtered.filter(b => b.created_at >= dateFrom);
        if (dateTo) filtered = filtered.filter(b => b.created_at <= dateTo + ' 23:59:59');
        if (playerKeyword) filtered = filtered.filter(b => b.player_id.toLowerCase().includes(playerKeyword));
        if (matchFilter) filtered = filtered.filter(b => `${b.team_a} vs ${b.team_b}` === matchFilter);
        if (pickFilter) filtered = filtered.filter(b => b.pick === pickFilter);
        if (resultFilter) filtered = filtered.filter(b => b.result === resultFilter);

        if (filtered.length === 0) { alert('沒有資料可以匯出'); return; }

        const BOM = '\uFEFF';
        const headers = ['玩家', '比賽', '預測', '金額', '結果', '時間'];
        const rows = filtered.map(b => {
            const resultText = { 'win': '正確', 'lose': '錯誤', 'pending': '等待中' }[b.result];
            return [b.player_id, `${b.team_a} vs ${b.team_b}`, `${b.pick} 勝`, b.amount || 0, resultText, b.created_at];
        });

        const csvContent = BOM + [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `GoalBet_預測紀錄.csv`;
        link.click();
        URL.revokeObjectURL(url);
    });

    // ===== Load Admin Coins =====
    let allCoinLogs = [];
    let coinPlayersList = [];

    async function loadAdminCoins() {
        try {
            const res = await fetch(`${API}/api/game/coin-logs`);
            allCoinLogs = await res.json();

            // Group by player
            const playerMap = {};
            allCoinLogs.forEach(l => {
                if (!playerMap[l.player_id]) {
                    playerMap[l.player_id] = { player_id: l.player_id, earned: 0, count: 0 };
                }
                playerMap[l.player_id].count++;
                if (l.amount > 0) playerMap[l.player_id].earned += l.amount;
            });
            coinPlayersList = Object.values(playerMap).sort((a, b) => b.earned - a.earned);

            // Get remaining kicks for each player
            const playersRes = await fetch(`${API}/api/players`);
            const playersData = await playersRes.json();
            const today = new Date().toISOString().substring(0, 10);

            coinPlayersList.forEach(p => {
                const todayLogs = allCoinLogs.filter(l =>
                    l.player_id === p.player_id && l.reason.includes('射門') && l.created_at.startsWith(today)
                );
                p.remaining = Math.max(0, 3 - todayLogs.length);
            });

            renderCoinPlayers(coinPlayersList);
        } catch (err) {
            console.error('Failed to load coin logs:', err);
        }
    }

    function renderCoinPlayers(players) {
        const tbody = document.getElementById('coinsTableBody');
        const countEl = document.getElementById('coinsCount');

        if (players.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">無符合條件的紀錄</td></tr>';
            countEl.textContent = '共 0 位玩家';
            return;
        }

        tbody.innerHTML = players.map(p => `
            <tr class="coin-player-row" data-id="${p.player_id}">
                <td><a href="#" class="player-link coin-enter-detail" data-id="${p.player_id}">${p.player_id}</a></td>
                <td><strong style="color:#27ae60">+${p.earned}</strong></td>
                <td>${p.count} 次</td>
                <td>${p.remaining} / 3</td>
                <td>
                    <button class="btn-icon coin-enter-detail" data-id="${p.player_id}" title="查看明細">
                        <i class="fas fa-arrow-right"></i>
                    </button>
                    <button class="btn-icon btn-reset-player-kick" data-id="${p.player_id}" title="重置今日次數">
                        <i class="fas fa-redo"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        countEl.textContent = `共 ${players.length} 位玩家`;

        // Bind enter detail
        document.querySelectorAll('.coin-enter-detail').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                showCoinDetail(btn.dataset.id);
            });
        });

        // Bind reset buttons
        document.querySelectorAll('.btn-reset-player-kick').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const playerId = btn.dataset.id;
                if (!confirm(`確定要重置玩家 ${playerId} 的今日射門次數嗎？`)) return;
                await resetPlayerKicks(playerId);
            });
        });
    }

    // Show detail view for a player
    async function showCoinDetail(playerId) {
        document.getElementById('coinsListView').classList.add('hidden');
        document.getElementById('coinsDetailView').classList.remove('hidden');
        document.getElementById('coinsDetailTitle').textContent = `玩家：${playerId}`;

        // Store current player for export
        document.getElementById('coinsDetailView').dataset.playerId = playerId;

        const playerLogs = allCoinLogs.filter(l => l.player_id === playerId);
        const totalEarned = playerLogs.reduce((sum, l) => sum + (l.amount > 0 ? l.amount : 0), 0);
        const totalSpent = playerLogs.reduce((sum, l) => sum + (l.amount < 0 ? Math.abs(l.amount) : 0), 0);
        const totalGames = playerLogs.filter(l => l.reason.includes('射門')).length;

        // Get player status from API
        try {
            const statusRes = await fetch(`${API}/api/players/${playerId}/status`);
            const statusData = await statusRes.json();

            // Update toggle button
            const toggleBtn = document.getElementById('coinDetailToggleBtn');
            if (statusData.is_active) {
                toggleBtn.textContent = '🟢 正常 — 點擊停權';
                toggleBtn.className = 'btn-danger';
            } else {
                toggleBtn.textContent = '🔴 已停權 — 點擊啟用';
                toggleBtn.className = 'btn-success';
            }
            toggleBtn.dataset.active = statusData.is_active;

            // Password status
            const pwStatus = document.getElementById('coinDetailPasswordStatus');
            if (statusData.has_password) {
                pwStatus.innerHTML = '🔒 已設定';
                pwStatus.style.color = '#27ae60';
            } else {
                pwStatus.innerHTML = '⚠️ 未設定';
                pwStatus.style.color = '#f39c12';
            }
        } catch (err) {}

        // Summary cards
        document.getElementById('coinsDetailSummary').innerHTML = `
            <div class="summary-card green">
                <span class="summary-value">+${totalEarned}</span>
                <span class="summary-label">累計獲得</span>
            </div>
            <div class="summary-card orange">
                <span class="summary-value">-${totalSpent}</span>
                <span class="summary-label">累計消耗</span>
            </div>
            <div class="summary-card blue">
                <span class="summary-value">${totalGames}</span>
                <span class="summary-label">射門次數</span>
            </div>
        `;

        // Detail table
        const tbody = document.getElementById('coinsDetailBody');
        tbody.innerHTML = playerLogs.map((l, i) => {
            const amountStyle = l.amount > 0 ? 'color:#27ae60;font-weight:700' :
                                l.amount < 0 ? 'color:#e74c3c;font-weight:700' : 'color:#999';
            const amountText = l.amount > 0 ? `+${l.amount}` : `${l.amount}`;
            return `
                <tr>
                    <td>${i + 1}</td>
                    <td style="${amountStyle}">${amountText}</td>
                    <td>${l.reason}</td>
                    <td>${l.created_at}</td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="4" style="text-align:center">無紀錄</td></tr>';
    }

    // Back button
    document.getElementById('coinsBackBtn').addEventListener('click', () => {
        document.getElementById('coinsDetailView').classList.add('hidden');
        document.getElementById('coinsListView').classList.remove('hidden');
    });

    // Toggle player status (in detail view)
    document.getElementById('coinDetailToggleBtn').addEventListener('click', async () => {
        const playerId = document.getElementById('coinsDetailView').dataset.playerId;
        const btn = document.getElementById('coinDetailToggleBtn');
        const isActive = btn.dataset.active === '1';
        const action = isActive ? '停權' : '啟用';

        if (!confirm(`確定要${action}玩家 ${playerId} 嗎？`)) return;

        await fetch(`${API}/api/players/${playerId}/toggle`, { method: 'POST' });

        // Refresh
        if (isActive) {
            btn.textContent = '🔴 已停權 — 點擊啟用';
            btn.className = 'btn-success';
            btn.dataset.active = '0';
            alert(`已停權玩家 ${playerId}，前台將顯示「帳號異常」提示`);
        } else {
            btn.textContent = '🟢 正常 — 點擊停權';
            btn.className = 'btn-danger';
            btn.dataset.active = '1';
            alert(`已啟用玩家 ${playerId}`);
        }
    });

    // Reset kicks (in detail view)
    document.getElementById('coinDetailResetBtn').addEventListener('click', async () => {
        const playerId = document.getElementById('coinsDetailView').dataset.playerId;
        if (!confirm(`確定要重置玩家 ${playerId} 的今日射門次數嗎？`)) return;
        await resetPlayerKicks(playerId);
        showCoinDetail(playerId); // Refresh detail
    });

    // Grant extra kicks (in detail view)
    document.getElementById('coinDetailGrantBtn').addEventListener('click', async () => {
        const playerId = document.getElementById('coinsDetailView').dataset.playerId;
        const extra = parseInt(document.getElementById('coinDetailExtraKicks').value) || 0;

        if (extra <= 0) { alert('請輸入有效次數'); return; }
        if (!confirm(`確定要給予玩家 ${playerId} 額外 ${extra} 次射門機會嗎？`)) return;

        try {
            const res = await fetch(`${API}/api/game/grant-kicks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ player_id: playerId, extra: extra })
            });
            const data = await res.json();
            if (res.ok) {
                alert(`✅ 已給予玩家 ${playerId} 額外 ${extra} 次，目前剩餘 ${data.remaining} 次`);
                loadAdminCoins();
                showCoinDetail(playerId);
            } else {
                alert(data.error || '操作失敗');
            }
        } catch (err) {
            alert('操作失敗');
        }
    });

    // Reset password (in detail view)
    document.getElementById('coinDetailResetPwBtn').addEventListener('click', async () => {
        const playerId = document.getElementById('coinsDetailView').dataset.playerId;
        const newPassword = document.getElementById('coinDetailNewPassword').value.trim();

        const action = newPassword ? `將密碼重設為「${newPassword}」` : '清除密碼（玩家下次登入需重新設定）';
        if (!confirm(`確定要對玩家 ${playerId} ${action} 嗎？`)) return;

        try {
            const res = await fetch(`${API}/api/players/${playerId}/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ new_password: newPassword || null })
            });
            if (res.ok) {
                alert(`✅ 密碼已${newPassword ? '重設' : '清除'}`);
                document.getElementById('coinDetailNewPassword').value = '';
                showCoinDetail(playerId);
            }
        } catch (err) {
            alert('操作失敗');
        }
    });

    // Export single player coins
    document.getElementById('exportPlayerCoinsBtn').addEventListener('click', () => {
        const playerId = document.getElementById('coinsDetailView').dataset.playerId;
        const playerLogs = allCoinLogs.filter(l => l.player_id === playerId);

        if (playerLogs.length === 0) { alert('沒有資料可以匯出'); return; }

        const BOM = '\uFEFF';
        const headers = ['序號', '金幣', '原因', '時間'];
        const rows = playerLogs.map((l, i) => [i + 1, l.amount, l.reason, l.created_at]);
        const csvContent = BOM + [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `GoalBet_${playerId}_金幣紀錄.csv`;
        link.click();
        URL.revokeObjectURL(url);
    });

    // Coins search filter
    document.getElementById('coinsPlayerFilter').addEventListener('input', () => {
        const keyword = document.getElementById('coinsPlayerFilter').value.trim().toLowerCase();
        if (!keyword) {
            renderCoinPlayers(coinPlayersList);
        } else {
            const filtered = coinPlayersList.filter(p => p.player_id.toLowerCase().includes(keyword));
            renderCoinPlayers(filtered);
        }
    });

    // Export all coins
    document.getElementById('exportCoinsBtn').addEventListener('click', () => {
        if (allCoinLogs.length === 0) { alert('沒有資料可以匯出'); return; }

        const BOM = '\uFEFF';
        const headers = ['玩家', '金幣', '原因', '時間'];
        const rows = allCoinLogs.map(l => [l.player_id, l.amount, l.reason, l.created_at]);
        const csvContent = BOM + [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `GoalBet_全部金幣紀錄.csv`;
        link.click();
        URL.revokeObjectURL(url);
    });

    // Reset kicks for single player
    async function resetPlayerKicks(playerId) {
        try {
            const res = await fetch(`${API}/api/game/reset-kicks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ player_id: playerId })
            });
            if (res.ok) {
                alert(`✅ 已重置玩家 ${playerId} 的今日射門次數`);
                loadAdminCoins();
            }
        } catch (err) {
            alert('重置失敗');
        }
    }

    // Reset kick button (panel)
    document.getElementById('resetKickBtn').addEventListener('click', async () => {
        const playerId = document.getElementById('resetKickPlayerId').value.trim();
        if (!playerId) { alert('請輸入玩家 ID'); return; }
        if (!confirm(`確定要重置玩家 ${playerId} 的今日射門次數嗎？`)) return;
        await resetPlayerKicks(playerId);
    });

    // Reset all kicks
    document.getElementById('resetAllKicksBtn').addEventListener('click', async () => {
        if (!confirm('確定要重置所有玩家的今日射門次數嗎？')) return;
        try {
            const res = await fetch(`${API}/api/game/reset-kicks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reset_all: true })
            });
            if (res.ok) {
                alert('✅ 已重置所有玩家的今日射門次數');
                loadAdminCoins();
            }
        } catch (err) {
            alert('重置失敗');
        }
    });

    // ===== Rewards Management (金幣商城) =====
    let currentEditingRewardId = null;
    let rewardsInitialized = false;

    async function loadRewardsManagement() {
        if (!rewardsInitialized) {
            initRewardsEvents();
            rewardsInitialized = true;
        }
        await loadRewardsList();
        await loadRewardsClaims();
    }

    function initRewardsEvents() {
        const addBtn = document.getElementById('addRewardBtn');
        if (addBtn && !addBtn.dataset.initialized) {
            addBtn.dataset.initialized = 'true';
            addBtn.addEventListener('click', () => {
                currentEditingRewardId = null;
                document.getElementById('rewardFormTitle').textContent = '新增獎品';
                document.getElementById('rewardName').value = '';
                document.getElementById('rewardCoins').value = '';
                document.getElementById('rewardIcon').value = '🎁';
                document.getElementById('rewardActive').value = '1';
                document.getElementById('rewardForm').classList.remove('hidden');
            });
        }

        const cancelBtn = document.getElementById('cancelRewardBtn');
        if (cancelBtn && !cancelBtn.dataset.initialized) {
            cancelBtn.dataset.initialized = 'true';
            cancelBtn.addEventListener('click', () => {
                document.getElementById('rewardForm').classList.add('hidden');
            });
        }

        const saveBtn = document.getElementById('saveRewardBtn');
        if (saveBtn && !saveBtn.dataset.initialized) {
            saveBtn.dataset.initialized = 'true';
            saveBtn.addEventListener('click', async () => {
                const name = document.getElementById('rewardName').value.trim();
                const coins = parseInt(document.getElementById('rewardCoins').value);
                const icon = document.getElementById('rewardIcon').value.trim();
                const isActive = parseInt(document.getElementById('rewardActive').value);

                if (!name || !coins) {
                    alert('請填寫所有必填欄位');
                    return;
                }

                try {
                    const url = currentEditingRewardId 
                        ? `${API}/api/rewards/${currentEditingRewardId}`
                        : `${API}/api/rewards`;
                    const method = currentEditingRewardId ? 'PUT' : 'POST';

                    const res = await fetch(url, {
                        method,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, coins, icon, is_active: isActive })
                    });

                    if (res.ok) {
                        alert(currentEditingRewardId ? '獎品更新成功！' : '獎品新增成功！');
                        document.getElementById('rewardForm').classList.add('hidden');
                        loadRewardsList();
                    } else {
                        alert('操作失敗');
                    }
                } catch (err) {
                    alert('操作失敗');
                }
            });
        }
    }

    async function loadRewardsList() {
        try {
            const res = await fetch(`${API}/api/rewards`);
            const rewards = await res.json();
            const tbody = document.getElementById('rewardsTableBody');

            if (rewards.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#999">尚無獎品</td></tr>';
                return;
            }

            tbody.innerHTML = rewards.map(r => `
                <tr>
                    <td style="font-size:32px; text-align:center">${r.icon || '🎁'}</td>
                    <td><strong>${r.name}</strong></td>
                    <td><span style="color:var(--gold); font-weight:700">${r.coins}</span> 金幣</td>
                    <td>
                        <span class="status-badge ${r.is_active ? 'active' : 'inactive'}">
                            ${r.is_active ? '啟用' : '停用'}
                        </span>
                    </td>
                    <td>
                        <button class="btn-admin-secondary btn-sm" onclick="editReward(${r.id})">
                            <i class="fas fa-edit"></i> 編輯
                        </button>
                        <button class="btn-danger btn-sm" onclick="deleteReward(${r.id}, '${r.name}')">
                            <i class="fas fa-trash"></i> 刪除
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load rewards:', err);
        }
    }

    async function loadRewardsClaims() {
        try {
            const res = await fetch(`${API}/api/rewards/claims`);
            const claims = await res.json();
            const tbody = document.getElementById('rewardsClaimsTableBody');

            if (claims.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:#999">尚無兌換紀錄</td></tr>';
                return;
            }

            tbody.innerHTML = claims.map(c => `
                <tr>
                    <td><strong>${c.player_id}</strong></td>
                    <td>${c.reward_name}</td>
                    <td><span style="color:var(--gold); font-weight:700">${c.coins}</span> 金幣</td>
                    <td>${c.created_at}</td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load reward claims:', err);
        }
    }

    window.editReward = async (id) => {
        try {
            const res = await fetch(`${API}/api/rewards/${id}`);
            const reward = await res.json();

            currentEditingRewardId = id;
            document.getElementById('rewardFormTitle').textContent = '編輯獎品';
            document.getElementById('rewardName').value = reward.name;
            document.getElementById('rewardCoins').value = reward.coins;
            document.getElementById('rewardIcon').value = reward.icon || '🎁';
            document.getElementById('rewardActive').value = reward.is_active;
            document.getElementById('rewardForm').classList.remove('hidden');
        } catch (err) {
            alert('載入失敗');
        }
    };

    window.deleteReward = async (id, name) => {
        if (!confirm(`確定要刪除獎品「${name}」嗎？此操作無法撤銷！`)) return;

        try {
            const res = await fetch(`${API}/api/rewards/${id}`, { method: 'DELETE' });
            if (res.ok) {
                alert('刪除成功！');
                loadRewardsList();
            } else {
                alert('刪除失敗');
            }
        } catch (err) {
            alert('刪除失敗');
        }
    };

    // ===== Leaderboard Rewards Management (排行榜獎勵) =====
    let currentEditingLbRewardId = null;
    let lbRewardsInitialized = false;

    async function loadLeaderboardRewards() {
        if (!lbRewardsInitialized) {
            initLeaderboardRewardsEvents();
            lbRewardsInitialized = true;
        }
        await loadLbRewardsList();
        await loadLbDistributionHistory();
    }

    function initLeaderboardRewardsEvents() {
        const addBtn = document.getElementById('addLbRewardBtn');
        if (addBtn && !addBtn.dataset.initialized) {
            addBtn.dataset.initialized = 'true';
            addBtn.addEventListener('click', () => {
                currentEditingLbRewardId = null;
                document.getElementById('lbRewardFormTitle').textContent = '新增獎勵等級';
                document.getElementById('lbRewardRankStart').value = '';
                document.getElementById('lbRewardRankEnd').value = '';
                document.getElementById('lbRewardName').value = '';
                document.getElementById('lbRewardCoins').value = '';
                document.getElementById('lbRewardIcon').value = '🏆';
                document.getElementById('lbRewardActive').value = '1';
                document.getElementById('lbRewardForm').classList.remove('hidden');
            });
        }

        const cancelBtn = document.getElementById('cancelLbRewardBtn');
        if (cancelBtn && !cancelBtn.dataset.initialized) {
            cancelBtn.dataset.initialized = 'true';
            cancelBtn.addEventListener('click', () => {
                document.getElementById('lbRewardForm').classList.add('hidden');
            });
        }

        const saveBtn = document.getElementById('saveLbRewardBtn');
        if (saveBtn && !saveBtn.dataset.initialized) {
            saveBtn.dataset.initialized = 'true';
            saveBtn.addEventListener('click', async () => {
                const rankStart = parseInt(document.getElementById('lbRewardRankStart').value);
                const rankEnd = parseInt(document.getElementById('lbRewardRankEnd').value);
                const name = document.getElementById('lbRewardName').value.trim();
                const coins = parseInt(document.getElementById('lbRewardCoins').value);
                const icon = document.getElementById('lbRewardIcon').value.trim();
                const isActive = parseInt(document.getElementById('lbRewardActive').value);

                if (!rankStart || !rankEnd || !name || !coins) {
                    alert('請填寫所有必填欄位');
                    return;
                }

                if (rankStart > rankEnd) {
                    alert('排名範圍起始不能大於結束');
                    return;
                }

                try {
                    const url = currentEditingLbRewardId 
                        ? `${API}/api/leaderboard-rewards/${currentEditingLbRewardId}`
                        : `${API}/api/leaderboard-rewards`;
                    const method = currentEditingLbRewardId ? 'PUT' : 'POST';

                    const res = await fetch(url, {
                        method,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ rank_start: rankStart, rank_end: rankEnd, name, coins, icon, is_active: isActive })
                    });

                    if (res.ok) {
                        alert(currentEditingLbRewardId ? '獎勵更新成功！' : '獎勵新增成功！');
                        document.getElementById('lbRewardForm').classList.add('hidden');
                        loadLbRewardsList();
                    } else {
                        alert('操作失敗');
                    }
                } catch (err) {
                    alert('操作失敗');
                }
            });
        }

        const distributeBtn = document.getElementById('distributeLbRewardsBtn');
        if (distributeBtn && !distributeBtn.dataset.initialized) {
            distributeBtn.dataset.initialized = 'true';
            distributeBtn.addEventListener('click', async () => {
                const date = document.getElementById('lbDistributeDate').value;
                if (!date) {
                    alert('請選擇發放日期');
                    return;
                }

                if (!confirm('⚠️ 確定要發放排行榜獎勵嗎？\n\n此操作將根據當前排行榜名次自動發放金幣給符合條件的玩家。\n\n此操作無法撤銷！')) {
                    return;
                }

                try {
                    const res = await fetch(`${API}/api/leaderboard-rewards/distribute`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ date })
                    });

                    const data = await res.json();

                    if (res.ok) {
                        alert(`✅ 發放成功！\n\n共發放給 ${data.count} 位玩家\n總金幣：${data.total_coins}`);
                        loadLbDistributionHistory();
                    } else {
                        alert(`發放失敗：${data.error || '未知錯誤'}`);
                    }
                } catch (err) {
                    alert('發放失敗');
                }
            });
        }
    }

    async function loadLbRewardsList() {
        try {
            const res = await fetch(`${API}/api/leaderboard-rewards`);
            const rewards = await res.json();
            const tbody = document.getElementById('lbRewardsTableBody');

            if (rewards.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#999">尚無獎勵設定</td></tr>';
                return;
            }

            tbody.innerHTML = rewards.map(r => `
                <tr>
                    <td style="font-size:32px; text-align:center">${r.icon || '🏆'}</td>
                    <td><strong>第 ${r.rank_start}${r.rank_start !== r.rank_end ? `-${r.rank_end}` : ''} 名</strong></td>
                    <td>${r.name}</td>
                    <td><span style="color:var(--gold); font-weight:700">${r.coins}</span> 金幣</td>
                    <td>
                        <span class="status-badge ${r.is_active ? 'active' : 'inactive'}">
                            ${r.is_active ? '啟用' : '停用'}
                        </span>
                    </td>
                    <td>
                        <button class="btn-admin-secondary btn-sm" onclick="editLbReward(${r.id})">
                            <i class="fas fa-edit"></i> 編輯
                        </button>
                        <button class="btn-danger btn-sm" onclick="deleteLbReward(${r.id}, '${r.name}')">
                            <i class="fas fa-trash"></i> 刪除
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load leaderboard rewards:', err);
        }
    }

    async function loadLbDistributionHistory() {
        try {
            const res = await fetch(`${API}/api/leaderboard-rewards/distributions`);
            const distributions = await res.json();
            const tbody = document.getElementById('lbDistributionTableBody');

            if (distributions.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#999">尚未發放</td></tr>';
                return;
            }

            tbody.innerHTML = distributions.map(d => `
                <tr>
                    <td><strong>${d.player_id}</strong></td>
                    <td>第 ${d.rank} 名</td>
                    <td>${d.reward_name}</td>
                    <td><span style="color:var(--gold); font-weight:700">${d.coins}</span> 金幣</td>
                    <td>${d.created_at}</td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load distribution history:', err);
        }
    }

    window.editLbReward = async (id) => {
        try {
            const res = await fetch(`${API}/api/leaderboard-rewards/${id}`);
            const reward = await res.json();

            currentEditingLbRewardId = id;
            document.getElementById('lbRewardFormTitle').textContent = '編輯獎勵等級';
            document.getElementById('lbRewardRankStart').value = reward.rank_start;
            document.getElementById('lbRewardRankEnd').value = reward.rank_end;
            document.getElementById('lbRewardName').value = reward.name;
            document.getElementById('lbRewardCoins').value = reward.coins;
            document.getElementById('lbRewardIcon').value = reward.icon || '🏆';
            document.getElementById('lbRewardActive').value = reward.is_active;
            document.getElementById('lbRewardForm').classList.remove('hidden');
        } catch (err) {
            alert('載入失敗');
        }
    };

    window.deleteLbReward = async (id, name) => {
        if (!confirm(`確定要刪除獎勵「${name}」嗎？此操作無法撤銷！`)) return;

        try {
            const res = await fetch(`${API}/api/leaderboard-rewards/${id}`, { method: 'DELETE' });
            if (res.ok) {
                alert('刪除成功！');
                loadLbRewardsList();
            } else {
                alert('刪除失敗');
            }
        } catch (err) {
            alert('刪除失敗');
        }
    };

    // ===== Init =====
    loadDashboard();
});
