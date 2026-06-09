"""
GoalBet Backend Server
Flask + SQLite for World Cup 2026 Prediction
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3
import os
import random
import requests as http_requests
from datetime import datetime

app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)

DB_PATH = 'goalbet.db'


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS players (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_id TEXT UNIQUE NOT NULL,
            password TEXT DEFAULT NULL,
            coins INTEGER DEFAULT 0,
            created_at TEXT DEFAULT (datetime('now', 'localtime')),
            is_active INTEGER DEFAULT 1
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS matches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            team_a TEXT NOT NULL,
            team_b TEXT NOT NULL,
            flag_a TEXT DEFAULT '',
            flag_b TEXT DEFAULT '',
            group_name TEXT DEFAULT '',
            match_time TEXT NOT NULL,
            status TEXT DEFAULT 'upcoming',
            score_a INTEGER DEFAULT NULL,
            score_b INTEGER DEFAULT NULL,
            winner TEXT DEFAULT NULL,
            created_at TEXT DEFAULT (datetime('now', 'localtime'))
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS bets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_id TEXT NOT NULL,
            match_id INTEGER NOT NULL,
            pick TEXT NOT NULL,
            result TEXT DEFAULT 'pending',
            created_at TEXT DEFAULT (datetime('now', 'localtime')),
            FOREIGN KEY (match_id) REFERENCES matches(id),
            UNIQUE(player_id, match_id)
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS coin_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_id TEXT NOT NULL,
            amount INTEGER NOT NULL,
            reason TEXT NOT NULL,
            created_at TEXT DEFAULT (datetime('now', 'localtime'))
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS rewards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            cost INTEGER NOT NULL,
            image TEXT DEFAULT '',
            stock INTEGER DEFAULT -1,
            is_active INTEGER DEFAULT 1
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reward_claims (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_id TEXT NOT NULL,
            reward_id INTEGER NOT NULL,
            created_at TEXT DEFAULT (datetime('now', 'localtime')),
            FOREIGN KEY (reward_id) REFERENCES rewards(id)
        )
    ''')

    conn.commit()

    # Insert matches if empty
    if cursor.execute("SELECT COUNT(*) FROM matches").fetchone()[0] == 0:
        insert_world_cup_matches(cursor)
        conn.commit()

    # Insert sample rewards if empty
    if cursor.execute("SELECT COUNT(*) FROM rewards").fetchone()[0] == 0:
        sample_rewards = [
            ('神秘禮物 A', 100, '🎁', -1, 1),
            ('神秘禮物 B', 250, '🏆', -1, 1),
            ('神秘禮物 C', 500, '⭐', -1, 1),
            ('超級大獎', 1000, '👑', -1, 1),
        ]
        cursor.executemany(
            "INSERT INTO rewards (name, cost, image, stock, is_active) VALUES (?,?,?,?,?)",
            sample_rewards
        )
        conn.commit()

    conn.close()


def insert_world_cup_matches(cursor):
    """Insert all 2026 World Cup group stage matches"""
    matches = [
        # June 11
        ('墨西哥', '南非', '🇲🇽', '🇿🇦', 'A 組', '2026-06-11 15:00'),
        ('韓國', '捷克', '🇰🇷', '🇨🇿', 'A 組', '2026-06-11 22:00'),
        # June 12
        ('加拿大', '波士尼亞', '🇨🇦', '🇧🇦', 'B 組', '2026-06-12 15:00'),
        ('美國', '巴拉圭', '🇺🇸', '🇵🇾', 'D 組', '2026-06-12 21:00'),
        # June 13
        ('卡達', '瑞士', '🇶🇦', '🇨🇭', 'B 組', '2026-06-13 15:00'),
        ('巴西', '摩洛哥', '🇧🇷', '🇲🇦', 'C 組', '2026-06-13 18:00'),
        ('海地', '蘇格蘭', '🇭🇹', '🏴\U000E0067\U000E0062\U000E0073\U000E0063\U000E0074\U000E007F', 'C 組', '2026-06-13 21:00'),
        ('澳洲', '土耳其', '🇦🇺', '🇹🇷', 'D 組', '2026-06-14 00:00'),
        # June 14
        ('德國', '乘拉索', '🇩🇪', '🇨🇼', 'E 組', '2026-06-14 13:00'),
        ('荷蘭', '日本', '🇳🇱', '🇯🇵', 'F 組', '2026-06-14 16:00'),
        ('乘牙海岸', '厄瓜多', '🇨🇮', '🇪🇨', 'E 組', '2026-06-14 19:00'),
        ('突尼西亞', '瑞典', '🇹🇳', '🇸🇪', 'F 組', '2026-06-14 22:00'),
        # June 15
        ('西班牙', '乘德角', '🇪🇸', '🇨🇻', 'H 組', '2026-06-15 12:00'),
        ('比利時', '埃及', '🇧🇪', '🇪🇬', 'G 組', '2026-06-15 15:00'),
        ('沙烏地阿拉伯', '烏拉圭', '🇸🇦', '🇺🇾', 'H 組', '2026-06-15 18:00'),
        ('伊朗', '紐西蘭', '🇮🇷', '🇳🇿', 'G 組', '2026-06-15 21:00'),
        # June 16
        ('法國', '塞內加爾', '🇫🇷', '🇸🇳', 'I 組', '2026-06-16 15:00'),
        ('挪威', '伊拉克', '🇳🇴', '🇮🇶', 'I 組', '2026-06-16 18:00'),
        ('阿根廷', '阿爾及利亞', '🇦🇷', '🇩🇿', 'J 組', '2026-06-16 21:00'),
        ('奧地利', '約旦', '🇦🇹', '🇯🇴', 'J 組', '2026-06-17 00:00'),
        # June 17
        ('葡萄牙', '剛果民主', '🇵🇹', '🇨🇩', 'K 組', '2026-06-17 13:00'),
        ('英格蘭', '克羅埃西亞', '🏴\U000E0067\U000E0062\U000E0065\U000E006E\U000E0067\U000E007F', '🇭🇷', 'L 組', '2026-06-17 16:00'),
        ('迦納', '巴拿馬', '🇬🇭', '🇵🇦', 'L 組', '2026-06-17 19:00'),
        ('烏茲別克', '哥倫比亞', '🇺🇿', '🇨🇴', 'K 組', '2026-06-17 22:00'),
        # June 18 - Round 2
        ('南非', '捷克', '🇿🇦', '🇨🇿', 'A 組', '2026-06-18 12:00'),
        ('瑞士', '波士尼亞', '🇨🇭', '🇧🇦', 'B 組', '2026-06-18 15:00'),
        ('加拿大', '卡達', '🇨🇦', '🇶🇦', 'B 組', '2026-06-18 18:00'),
        ('墨西哥', '韓國', '🇲🇽', '🇰🇷', 'A 組', '2026-06-18 21:00'),
        # June 19
        ('美國', '澳洲', '🇺🇸', '🇦🇺', 'D 組', '2026-06-19 15:00'),
        ('蘇格蘭', '摩洛哥', '🏴\U000E0067\U000E0062\U000E0073\U000E0063\U000E0074\U000E007F', '🇲🇦', 'C 組', '2026-06-19 15:00'),
        ('巴西', '海地', '🇧🇷', '🇭🇹', 'C 組', '2026-06-19 21:00'),
        ('巴拉圭', '土耳其', '🇵🇾', '🇹🇷', 'D 組', '2026-06-20 00:00'),
        # June 20
        ('荷蘭', '瑞典', '🇳🇱', '🇸🇪', 'F 組', '2026-06-20 13:00'),
        ('德國', '象牙海岸', '🇩🇪', '🇨🇮', 'E 組', '2026-06-20 16:00'),
        ('厄瓜多', '乘拉索', '🇪🇨', '🇨🇼', 'E 組', '2026-06-20 20:00'),
        ('突尼西亞', '日本', '🇹🇳', '🇯🇵', 'F 組', '2026-06-21 00:00'),
        # June 21
        ('西班牙', '沙烏地阿拉伯', '🇪🇸', '🇸🇦', 'H 組', '2026-06-21 12:00'),
        ('比利時', '伊朗', '🇧🇪', '🇮🇷', 'G 組', '2026-06-21 15:00'),
        ('烏拉圭', '乘德角', '🇺🇾', '🇨🇻', 'H 組', '2026-06-21 18:00'),
        ('紐西蘭', '埃及', '🇳🇿', '🇪🇬', 'G 組', '2026-06-21 21:00'),
        # June 22
        ('阿根廷', '奧地利', '🇦🇷', '🇦🇹', 'J 組', '2026-06-22 13:00'),
        ('法國', '伊拉克', '🇫🇷', '🇮🇶', 'I 組', '2026-06-22 17:00'),
        ('挪威', '塞內加爾', '🇳🇴', '🇸🇳', 'I 組', '2026-06-22 20:00'),
        ('約旦', '阿爾及利亞', '🇯🇴', '🇩🇿', 'J 組', '2026-06-22 23:00'),
        # June 23
        ('葡萄牙', '烏茲別克', '🇵🇹', '🇺🇿', 'K 組', '2026-06-23 13:00'),
        ('英格蘭', '迦納', '🏴\U000E0067\U000E0062\U000E0065\U000E006E\U000E0067\U000E007F', '🇬🇭', 'L 組', '2026-06-23 16:00'),
        ('巴拿馬', '克羅埃西亞', '🇵🇦', '🇭🇷', 'L 組', '2026-06-23 19:00'),
        ('哥倫比亞', '剛果民主', '🇨🇴', '🇨🇩', 'K 組', '2026-06-23 22:00'),
        # June 24 - Round 3
        ('加拿大', '瑞士', '🇨🇦', '🇨🇭', 'B 組', '2026-06-24 15:00'),
        ('卡達', '波士尼亞', '🇶🇦', '🇧🇦', 'B 組', '2026-06-24 15:00'),
        ('蘇格蘭', '巴西', '🏴\U000E0067\U000E0062\U000E0073\U000E0063\U000E0074\U000E007F', '🇧🇷', 'C 組', '2026-06-24 18:00'),
        ('摩洛哥', '海地', '🇲🇦', '🇭🇹', 'C 組', '2026-06-24 18:00'),
        ('墨西哥', '捷克', '🇲🇽', '🇨🇿', 'A 組', '2026-06-24 21:00'),
        ('韓國', '南非', '🇰🇷', '🇿🇦', 'A 組', '2026-06-24 21:00'),
        # June 25
        ('厄瓜多', '德國', '🇪🇨', '🇩🇪', 'E 組', '2026-06-25 16:00'),
        ('乘拉索', '象牙海岸', '🇨🇼', '🇨🇮', 'E 組', '2026-06-25 16:00'),
        ('突尼西亞', '荷蘭', '🇹🇳', '🇳🇱', 'F 組', '2026-06-25 19:00'),
        ('日本', '瑞典', '🇯🇵', '🇸🇪', 'F 組', '2026-06-25 19:00'),
        ('美國', '土耳其', '🇺🇸', '🇹🇷', 'D 組', '2026-06-25 22:00'),
        ('巴拉圭', '澳洲', '🇵🇾', '🇦🇺', 'D 組', '2026-06-25 22:00'),
        # June 26
        ('挪威', '法國', '🇳🇴', '🇫🇷', 'I 組', '2026-06-26 15:00'),
        ('塞內加爾', '伊拉克', '🇸🇳', '🇮🇶', 'I 組', '2026-06-26 15:00'),
        ('烏拉圭', '西班牙', '🇺🇾', '🇪🇸', 'H 組', '2026-06-26 20:00'),
        ('乘德角', '沙烏地阿拉伯', '🇨🇻', '🇸🇦', 'H 組', '2026-06-26 20:00'),
        ('紐西蘭', '比利時', '🇳🇿', '🇧🇪', 'G 組', '2026-06-26 23:00'),
        ('埃及', '伊朗', '🇪🇬', '🇮🇷', 'G 組', '2026-06-26 23:00'),
        # June 27
        ('巴拿馬', '英格蘭', '🇵🇦', '🏴\U000E0067\U000E0062\U000E0065\U000E006E\U000E0067\U000E007F', 'L 組', '2026-06-27 17:00'),
        ('克羅埃西亞', '迦納', '🇭🇷', '🇬🇭', 'L 組', '2026-06-27 17:00'),
        ('哥倫比亞', '葡萄牙', '🇨🇴', '🇵🇹', 'K 組', '2026-06-27 19:30'),
        ('烏茲別克', '剛果民主', '🇺🇿', '🇨🇩', 'K 組', '2026-06-27 19:30'),
        ('約旦', '阿根廷', '🇯🇴', '🇦🇷', 'J 組', '2026-06-27 22:00'),
        ('阿爾及利亞', '奧地利', '🇩🇿', '🇦🇹', 'J 組', '2026-06-27 22:00'),
    ]

    cursor.executemany('''
        INSERT INTO matches (team_a, team_b, flag_a, flag_b, group_name, match_time, status)
        VALUES (?, ?, ?, ?, ?, ?, 'upcoming')
    ''', matches)


# ===== Static Files =====
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')


@app.route('/admin.html')
def admin():
    return send_from_directory('.', 'admin.html')


# ===== Player API =====
@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    player_id = data.get('player_id', '').strip()
    password = data.get('password', '').strip()
    is_setup = data.get('is_setup', False)  # First time setting password

    if not player_id:
        return jsonify({'error': '請輸入玩家 ID'}), 400

    # Validate: 8-9 digits only
    if not player_id.isdigit() or len(player_id) < 8 or len(player_id) > 9:
        return jsonify({'error': '玩家 ID 必須為 8~9 碼純數字'}), 400

    conn = get_db()
    cursor = conn.cursor()
    player = cursor.execute("SELECT * FROM players WHERE player_id = ?", (player_id,)).fetchone()

    if player:
        if not player['is_active']:
            conn.close()
            return jsonify({'error': '此帳號已被停權'}), 403

        # Player exists - check if password is set
        if player['password'] is None:
            # First time login - need to set password
            if is_setup and password:
                cursor.execute("UPDATE players SET password = ? WHERE player_id = ?", (password, player_id))
                conn.commit()
            else:
                conn.close()
                return jsonify({'needs_setup': True, 'message': '首次登入，請設定密碼'}), 200
        else:
            # Password exists - verify
            if not password:
                conn.close()
                return jsonify({'error': '請輸入密碼'}), 400
            if player['password'] != password:
                conn.close()
                return jsonify({'error': '密碼錯誤'}), 401
    else:
        # New player - create and ask for password setup
        cursor.execute("INSERT INTO players (player_id) VALUES (?)", (player_id,))
        conn.commit()
        if is_setup and password:
            cursor.execute("UPDATE players SET password = ? WHERE player_id = ?", (password, player_id))
            conn.commit()
        else:
            conn.close()
            return jsonify({'needs_setup': True, 'message': '首次登入，請設定密碼'}), 200

    # Get updated player data
    player = cursor.execute("SELECT * FROM players WHERE player_id = ?", (player_id,)).fetchone()

    # Record IP and country
    client_ip = request.headers.get('X-Forwarded-For', request.remote_addr)
    if client_ip:
        client_ip = client_ip.split(',')[0].strip()
        country = None
        try:
            geo_res = http_requests.get(f'http://ip-api.com/json/{client_ip}?fields=country,countryCode', timeout=2)
            if geo_res.status_code == 200:
                geo_data = geo_res.json()
                country = geo_data.get('country', None)
        except:
            pass
        cursor.execute("UPDATE players SET last_ip = ?, country = ? WHERE player_id = ?",
                       (client_ip, country, player_id))
        conn.commit()

    # Get remaining kicks today
    today = datetime.now().strftime('%Y-%m-%d')
    today_count = cursor.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason LIKE '%射門%' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]
    remaining = max(0, 3 - today_count)

    conn.close()
    return jsonify({
        'success': True,
        'player_id': player_id,
        'coins': player['coins'],
        'remaining_kicks': remaining
    })


@app.route('/api/check-player', methods=['POST'])
def check_player():
    """Check if player exists and has password set"""
    data = request.json
    player_id = data.get('player_id', '').strip()
    if not player_id:
        return jsonify({'error': '請輸入玩家 ID'}), 400

    # Validate: 8-9 digits only
    if not player_id.isdigit() or len(player_id) < 8 or len(player_id) > 9:
        return jsonify({'error': '玩家 ID 必須為 8~9 碼純數字'}), 400

    conn = get_db()
    player = conn.execute("SELECT * FROM players WHERE player_id = ?", (player_id,)).fetchone()
    conn.close()

    if player:
        if not player['is_active']:
            return jsonify({'error': '此帳號已被停權'}), 403
        return jsonify({
            'exists': True,
            'has_password': player['password'] is not None
        })
    else:
        # New player
        return jsonify({
            'exists': False,
            'has_password': False
        })


# ===== Matches API =====
@app.route('/api/matches', methods=['GET'])
def get_matches():
    conn = get_db()
    # Admin sees all, frontend only sees non-hidden
    show_all = request.args.get('all', '0') == '1'
    if show_all:
        matches = conn.execute("SELECT * FROM matches ORDER BY match_time ASC").fetchall()
    else:
        matches = conn.execute("SELECT * FROM matches WHERE status != 'hidden' ORDER BY match_time ASC").fetchall()
    conn.close()
    return jsonify([dict(m) for m in matches])


@app.route('/api/matches', methods=['POST'])
def create_match():
    data = request.json
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO matches (team_a, team_b, flag_a, flag_b, group_name, match_time, status)
        VALUES (?, ?, ?, ?, ?, ?, 'upcoming')
    ''', (data['team_a'], data['team_b'], data.get('flag_a', ''), data.get('flag_b', ''),
          data.get('group_name', ''), data['match_time']))
    conn.commit()
    match_id = cursor.lastrowid
    conn.close()
    return jsonify({'success': True, 'id': match_id})


@app.route('/api/matches/<int:match_id>', methods=['PUT'])
def update_match(match_id):
    data = request.json
    conn = get_db()
    cursor = conn.cursor()

    fields = []
    values = []
    for key in ['status', 'winner', 'score_a', 'score_b', 'team_a', 'team_b', 'match_time', 'group_name']:
        if key in data:
            fields.append(f"{key} = ?")
            values.append(data[key])

    if fields:
        values.append(match_id)
        cursor.execute(f"UPDATE matches SET {', '.join(fields)} WHERE id = ?", values)

    # If winner is set, update bets and pay winners 1:1
    if 'winner' in data and data['winner']:
        winner = data['winner']

        match_info = cursor.execute("SELECT team_a, team_b FROM matches WHERE id = ?", (match_id,)).fetchone()
        match_name = f"{match_info['team_a']} vs {match_info['team_b']}" if match_info else f"比賽 #{match_id}"

        if winner == 'draw':
            # Draw: refund all bets
            all_bets = cursor.execute(
                "SELECT player_id, amount FROM bets WHERE match_id = ?", (match_id,)
            ).fetchall()
            cursor.execute("UPDATE bets SET result = 'draw' WHERE match_id = ?", (match_id,))
            for bet in all_bets:
                pid = bet['player_id']
                bet_amount = bet['amount']
                cursor.execute("UPDATE players SET coins = coins + ? WHERE player_id = ?", (bet_amount, pid))
                cursor.execute(
                    "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, ?, ?)",
                    (pid, bet_amount, f'和局退還 (比賽 #{match_id}，{match_name})')
                )
        else:
            # Mark correct/incorrect bets
            cursor.execute("UPDATE bets SET result = 'win' WHERE match_id = ? AND pick = ?", (match_id, winner))
            cursor.execute("UPDATE bets SET result = 'lose' WHERE match_id = ? AND pick != ?", (match_id, winner))

            # Pay winners 1:1 (return bet + same amount as profit)
            winning_bets = cursor.execute(
                "SELECT player_id, amount FROM bets WHERE match_id = ? AND pick = ?",
                (match_id, winner)
            ).fetchall()

            for bet in winning_bets:
                pid = bet['player_id']
                bet_amount = bet['amount']
                payout = bet_amount * 2  # Return bet + 1:1 profit
                cursor.execute("UPDATE players SET coins = coins + ? WHERE player_id = ?", (payout, pid))
                cursor.execute(
                    "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, ?, ?)",
                    (pid, payout, f'預測正確獎勵 1賠1 (比賽 #{match_id}，{match_name}，押 {bet_amount})')
                )

    conn.commit()
    conn.close()
    return jsonify({'success': True})


@app.route('/api/matches/<int:match_id>', methods=['DELETE'])
def delete_match(match_id):
    """Soft delete - mark as hidden"""
    data = request.json or {}
    permanent = data.get('permanent', False)
    password = data.get('password', '')

    conn = get_db()

    if permanent:
        # Permanent delete requires password
        if password != '0810':
            conn.close()
            return jsonify({'error': '密碼錯誤，無法刪除'}), 403
        conn.execute("DELETE FROM bets WHERE match_id = ?", (match_id,))
        conn.execute("DELETE FROM matches WHERE id = ?", (match_id,))
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': '已永久刪除'})
    else:
        # Soft delete - mark as hidden
        conn.execute("UPDATE matches SET status = 'hidden' WHERE id = ?", (match_id,))
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': '已隱藏'})


@app.route('/api/matches/<int:match_id>/hot', methods=['POST'])
def toggle_hot(match_id):
    """Toggle hot game status"""
    conn = get_db()
    match = conn.execute("SELECT is_hot FROM matches WHERE id = ?", (match_id,)).fetchone()
    if not match:
        conn.close()
        return jsonify({'error': '比賽不存在'}), 404
    new_status = 0 if match['is_hot'] else 1
    conn.execute("UPDATE matches SET is_hot = ? WHERE id = ?", (new_status, match_id))
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'is_hot': new_status})


@app.route('/api/matches/<int:match_id>/detail', methods=['GET'])
def get_match_detail(match_id):
    """Get match detail with all bets for admin"""
    conn = get_db()
    match = conn.execute("SELECT * FROM matches WHERE id = ?", (match_id,)).fetchone()
    if not match:
        conn.close()
        return jsonify({'error': '比賽不存在'}), 404

    bets = conn.execute('''
        SELECT b.*, p.player_id FROM bets b
        JOIN players p ON b.player_id = p.player_id
        WHERE b.match_id = ?
        ORDER BY b.created_at DESC
    ''', (match_id,)).fetchall()

    # Pool stats
    total_pool = sum(b['amount'] for b in bets) if bets else 0
    pool_a = sum(b['amount'] for b in bets if b['pick'] == match['team_a'])
    pool_b = sum(b['amount'] for b in bets if b['pick'] == match['team_b'])

    conn.close()

    return jsonify({
        'match': dict(match),
        'bets': [dict(b) for b in bets],
        'total_pool': total_pool,
        'pool_a': pool_a,
        'pool_b': pool_b,
    })


@app.route('/api/matches/<int:match_id>/count', methods=['GET'])
def get_match_bet_count(match_id):
    conn = get_db()
    # Get pool stats
    stats = conn.execute('''
        SELECT 
            COUNT(*) as total_bets,
            COALESCE(SUM(amount), 0) as total_pool,
            COALESCE(SUM(CASE WHEN pick = (SELECT team_a FROM matches WHERE id = ?) THEN amount ELSE 0 END), 0) as pool_a,
            COALESCE(SUM(CASE WHEN pick = (SELECT team_b FROM matches WHERE id = ?) THEN amount ELSE 0 END), 0) as pool_b,
            COALESCE(SUM(CASE WHEN pick = (SELECT team_a FROM matches WHERE id = ?) THEN 1 ELSE 0 END), 0) as count_a,
            COALESCE(SUM(CASE WHEN pick = (SELECT team_b FROM matches WHERE id = ?) THEN 1 ELSE 0 END), 0) as count_b
        FROM bets WHERE match_id = ?
    ''', (match_id, match_id, match_id, match_id, match_id)).fetchone()
    conn.close()

    total_pool = stats['total_pool'] or 0
    pool_a = stats['pool_a'] or 0
    pool_b = stats['pool_b'] or 0
    pct_a = round(pool_a / total_pool * 100) if total_pool > 0 else 50
    pct_b = 100 - pct_a if total_pool > 0 else 50

    return jsonify({
        'count': stats['total_bets'],
        'total_pool': total_pool,
        'pool_a': pool_a,
        'pool_b': pool_b,
        'count_a': stats['count_a'],
        'count_b': stats['count_b'],
        'pct_a': pct_a,
        'pct_b': pct_b,
    })


# ===== Bets API =====
@app.route('/api/bets', methods=['POST'])
def place_bet():
    data = request.json
    player_id = data.get('player_id', '').strip()
    match_id = data.get('match_id')
    pick = data.get('pick', '').strip()
    amount = data.get('amount', 1)

    if not player_id or not match_id or not pick:
        return jsonify({'error': '資料不完整'}), 400

    if amount < 1:
        return jsonify({'error': '最低押注 1 足球金幣'}), 400

    conn = get_db()
    cursor = conn.cursor()

    # Check player has enough coins
    player = cursor.execute("SELECT coins FROM players WHERE player_id = ?", (player_id,)).fetchone()
    if not player:
        conn.close()
        return jsonify({'error': '玩家不存在'}), 404
    if player['coins'] < amount:
        conn.close()
        return jsonify({'error': '足球金幣不足！'}), 400

    match = cursor.execute("SELECT * FROM matches WHERE id = ?", (match_id,)).fetchone()
    if not match:
        conn.close()
        return jsonify({'error': '比賽不存在'}), 404
    if match['status'] == 'finished':
        conn.close()
        return jsonify({'error': '比賽已結束，無法預測'}), 400

    # Check if match has started (compare UTC time)
    from datetime import datetime as dt2
    try:
        match_dt = dt2.strptime(match['match_time'], '%Y-%m-%d %H:%M')
        now_utc = dt2.utcnow()
        if now_utc >= match_dt:
            conn.close()
            return jsonify({'error': '比賽已開始，無法押注'}), 400
    except:
        pass

    existing = cursor.execute(
        "SELECT * FROM bets WHERE player_id = ? AND match_id = ?", (player_id, match_id)
    ).fetchone()
    if existing:
        conn.close()
        return jsonify({'error': '你已經預測過這場比賽了'}), 400

    # Deduct coins and place bet
    cursor.execute("UPDATE players SET coins = coins - ? WHERE player_id = ?", (amount, player_id))
    cursor.execute("INSERT INTO bets (player_id, match_id, pick, amount) VALUES (?, ?, ?, ?)",
                   (player_id, match_id, pick, amount))
    cursor.execute("INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, ?, ?)",
                   (player_id, -amount, f'押注 {pick} (比賽 #{match_id}，{match["team_a"]} vs {match["team_b"]})'))
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'message': f'預測成功！押注 {amount} 足球金幣'})


@app.route('/api/bets/<string:player_id>', methods=['GET'])
def get_player_bets(player_id):
    conn = get_db()
    bets = conn.execute('''
        SELECT b.*, m.team_a, m.team_b, m.flag_a, m.flag_b, m.status as match_status, m.winner
        FROM bets b JOIN matches m ON b.match_id = m.id
        WHERE b.player_id = ?
        ORDER BY b.created_at DESC
    ''', (player_id,)).fetchall()
    conn.close()
    return jsonify([dict(b) for b in bets])


@app.route('/api/bets/<string:player_id>/active', methods=['GET'])
def get_player_active_bets(player_id):
    """Get player's bets for currently active matches (for showing on cards)"""
    conn = get_db()
    bets = conn.execute('''
        SELECT match_id, pick, amount FROM bets WHERE player_id = ?
    ''', (player_id,)).fetchall()
    conn.close()
    result = {}
    for b in bets:
        result[str(b['match_id'])] = {'pick': b['pick'], 'amount': b['amount']}
    return jsonify(result)


@app.route('/api/bets/all', methods=['GET'])
def get_all_bets():
    conn = get_db()
    bets = conn.execute('''
        SELECT b.*, m.team_a, m.team_b
        FROM bets b JOIN matches m ON b.match_id = m.id
        ORDER BY b.created_at DESC
    ''').fetchall()
    conn.close()
    return jsonify([dict(b) for b in bets])


# ===== Players API =====
@app.route('/api/players', methods=['GET'])
def get_players():
    conn = get_db()
    players = conn.execute('''
        SELECT p.player_id, p.created_at, p.is_active, p.coins, p.last_ip, p.country,
            COUNT(b.id) as total_bets,
            SUM(CASE WHEN b.result = 'win' THEN 1 ELSE 0 END) as wins
        FROM players p
        LEFT JOIN bets b ON p.player_id = b.player_id
        GROUP BY p.player_id
        ORDER BY wins DESC
    ''').fetchall()
    conn.close()

    result = []
    for p in players:
        total = p['total_bets'] or 0
        wins = p['wins'] or 0
        result.append({
            'player_id': p['player_id'],
            'created_at': p['created_at'],
            'is_active': p['is_active'],
            'coins': p['coins'],
            'last_ip': p['last_ip'],
            'country': p['country'],
            'total_bets': total,
            'wins': wins,
            'win_rate': f"{round(wins/total*100)}%" if total > 0 else "0%",
        })
    return jsonify(result)


@app.route('/api/players/<string:player_id>/toggle', methods=['POST'])
def toggle_player(player_id):
    conn = get_db()
    player = conn.execute("SELECT is_active FROM players WHERE player_id = ?", (player_id,)).fetchone()
    if not player:
        conn.close()
        return jsonify({'error': '玩家不存在'}), 404
    new_status = 0 if player['is_active'] else 1
    conn.execute("UPDATE players SET is_active = ? WHERE player_id = ?", (new_status, player_id))
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'is_active': new_status})


@app.route('/api/players/<string:player_id>/status', methods=['GET'])
def get_player_status(player_id):
    conn = get_db()
    player = conn.execute("SELECT is_active, coins, password FROM players WHERE player_id = ?", (player_id,)).fetchone()
    conn.close()
    if not player:
        return jsonify({'error': '玩家不存在'}), 404
    today = datetime.now().strftime('%Y-%m-%d')
    conn2 = get_db()
    today_count = conn2.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason LIKE '%射門%' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]
    conn2.close()
    return jsonify({
        'is_active': player['is_active'],
        'coins': player['coins'],
        'remaining_kicks': max(0, 3 - today_count),
        'has_password': player['password'] is not None
    })


@app.route('/api/players/<string:player_id>/reset-password', methods=['POST'])
def reset_password(player_id):
    """Admin reset player password"""
    data = request.json
    new_password = data.get('new_password', '').strip() if data else ''

    conn = get_db()
    player = conn.execute("SELECT * FROM players WHERE player_id = ?", (player_id,)).fetchone()
    if not player:
        conn.close()
        return jsonify({'error': '玩家不存在'}), 404

    if new_password:
        # Set new password
        conn.execute("UPDATE players SET password = ? WHERE player_id = ?", (new_password, player_id))
    else:
        # Clear password (force re-setup on next login)
        conn.execute("UPDATE players SET password = NULL WHERE player_id = ?", (player_id,))

    conn.commit()
    conn.close()
    return jsonify({'success': True})


# ===== Leaderboard =====
@app.route('/api/leaderboard', methods=['GET'])
def get_leaderboard():
    conn = get_db()
    leaders = conn.execute('''
        SELECT player_id, COUNT(*) as total_bets,
            SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) as wins
        FROM bets GROUP BY player_id
        ORDER BY wins DESC, total_bets ASC LIMIT 20
    ''').fetchall()
    conn.close()
    return jsonify([dict(l) for l in leaders])


# ===== Stats =====
@app.route('/api/stats/charts', methods=['GET'])
def get_chart_data():
    """Get data for dashboard charts"""
    conn = get_db()

    # Daily pool (last 14 days)
    daily_pool = conn.execute('''
        SELECT DATE(created_at) as day, SUM(amount) as total
        FROM bets
        GROUP BY DATE(created_at)
        ORDER BY day DESC LIMIT 14
    ''').fetchall()
    daily_pool = list(reversed([{'day': r['day'], 'total': r['total'] or 0} for r in daily_pool]))

    # Daily new players (last 14 days)
    daily_players = conn.execute('''
        SELECT DATE(created_at) as day, COUNT(*) as count
        FROM players
        GROUP BY DATE(created_at)
        ORDER BY day DESC LIMIT 14
    ''').fetchall()
    daily_players = list(reversed([{'day': r['day'], 'count': r['count']} for r in daily_players]))

    # Top matches by pool (top 8)
    match_pools = conn.execute('''
        SELECT m.team_a || ' vs ' || m.team_b as name, COALESCE(SUM(b.amount), 0) as pool
        FROM matches m LEFT JOIN bets b ON m.id = b.match_id
        GROUP BY m.id
        HAVING pool > 0
        ORDER BY pool DESC LIMIT 8
    ''').fetchall()
    match_pools = [{'name': r['name'], 'pool': r['pool']} for r in match_pools]

    # Result distribution
    results = conn.execute('''
        SELECT result, COUNT(*) as count FROM bets GROUP BY result
    ''').fetchall()
    results = {r['result']: r['count'] for r in results}

    conn.close()
    return jsonify({
        'daily_pool': daily_pool,
        'daily_players': daily_players,
        'match_pools': match_pools,
        'results': results,
    })


@app.route('/api/stats', methods=['GET'])
def get_stats():
    conn = get_db()
    total_players = conn.execute("SELECT COUNT(*) FROM players").fetchone()[0]
    total_matches = conn.execute("SELECT COUNT(*) FROM matches WHERE status = 'upcoming'").fetchone()[0]
    finished_matches = conn.execute("SELECT COUNT(*) FROM matches WHERE status = 'finished'").fetchone()[0]
    total_bets = conn.execute("SELECT COUNT(*) FROM bets").fetchone()[0]
    total_pool = conn.execute("SELECT COALESCE(SUM(amount), 0) FROM bets").fetchone()[0]
    total_wins = conn.execute("SELECT COUNT(*) FROM bets WHERE result = 'win'").fetchone()[0]
    total_resolved = conn.execute("SELECT COUNT(*) FROM bets WHERE result != 'pending'").fetchone()[0]
    
    # Platform revenue (5% of settled pools)
    settled_pool = conn.execute('''
        SELECT COALESCE(SUM(b.amount), 0) FROM bets b
        JOIN matches m ON b.match_id = m.id
        WHERE m.status = 'finished'
    ''').fetchone()[0]
    platform_revenue = int(settled_pool * 0.05)

    # Total coins in circulation
    total_coins = conn.execute("SELECT COALESCE(SUM(coins), 0) FROM players").fetchone()[0]

    # Today's stats
    today = datetime.now().strftime('%Y-%m-%d')
    today_bets = conn.execute("SELECT COUNT(*) FROM bets WHERE created_at LIKE ?", (f'{today}%',)).fetchone()[0]
    today_new_players = conn.execute("SELECT COUNT(*) FROM players WHERE created_at LIKE ?", (f'{today}%',)).fetchone()[0]
    today_pool = conn.execute("SELECT COALESCE(SUM(amount), 0) FROM bets WHERE created_at LIKE ?", (f'{today}%',)).fetchone()[0]

    # Hot games count
    hot_games = conn.execute("SELECT COUNT(*) FROM matches WHERE is_hot = 1").fetchone()[0]

    # Top match by pool
    top_match = conn.execute('''
        SELECT m.team_a, m.team_b, COALESCE(SUM(b.amount), 0) as pool
        FROM matches m LEFT JOIN bets b ON m.id = b.match_id
        GROUP BY m.id ORDER BY pool DESC LIMIT 1
    ''').fetchone()

    conn.close()
    avg_rate = f"{round(total_wins/total_resolved*100)}%" if total_resolved > 0 else "0%"

    return jsonify({
        'total_players': total_players,
        'active_matches': total_matches,
        'finished_matches': finished_matches,
        'total_bets': total_bets,
        'total_pool': total_pool,
        'platform_revenue': platform_revenue,
        'settled_pool': settled_pool,
        'total_coins': total_coins,
        'avg_win_rate': avg_rate,
        'today_bets': today_bets,
        'today_new_players': today_new_players,
        'today_pool': today_pool,
        'hot_games': hot_games,
        'top_match': f"{top_match['team_a']} vs {top_match['team_b']} ({top_match['pool']})" if top_match else '--',
    })


# ===== Mini Game: Penalty Kick =====
@app.route('/api/game/daily-login', methods=['POST'])
def daily_login_reward():
    """Daily login reward: 1 football coin per day"""
    data = request.json
    player_id = data.get('player_id', '').strip()
    if not player_id:
        return jsonify({'error': '資料不完整'}), 400

    conn = get_db()
    cursor = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')

    # Check if already claimed today
    claimed = cursor.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason = '每日登入獎勵' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]

    if claimed > 0:
        conn.close()
        return jsonify({'error': '今日已領取', 'already_claimed': True}), 400

    # Give 1 coin
    cursor.execute("UPDATE players SET coins = coins + 1 WHERE player_id = ?", (player_id,))
    cursor.execute(
        "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, 1, '每日登入獎勵')",
        (player_id,)
    )
    conn.commit()

    new_coins = cursor.execute("SELECT coins FROM players WHERE player_id = ?", (player_id,)).fetchone()['coins']
    conn.close()
    return jsonify({'success': True, 'coins': new_coins, 'message': '領取成功！+1 足球金幣'})


@app.route('/api/game/daily-login-status/<string:player_id>', methods=['GET'])
def daily_login_status(player_id):
    """Check if player has already claimed daily login reward today"""
    conn = get_db()
    today = datetime.now().strftime('%Y-%m-%d')
    claimed = conn.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason = '每日登入獎勵' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]
    conn.close()
    return jsonify({'claimed': claimed > 0})


@app.route('/api/game/kick', methods=['POST'])
def penalty_kick():
    """Mini game - penalty kick to earn coins (3 times per day)"""
    data = request.json
    player_id = data.get('player_id', '').strip()
    direction = data.get('direction', '')  # left, center, right

    if not player_id or not direction:
        return jsonify({'error': '資料不完整'}), 400

    conn = get_db()
    cursor = conn.cursor()

    # Check daily limit (3 times per day)
    today = datetime.now().strftime('%Y-%m-%d')
    today_count = cursor.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason LIKE '%射門%' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]

    if today_count >= 3:
        conn.close()
        return jsonify({'error': '今日遊玩次數已用完（每日 3 次），明天再來吧！', 'remaining': 0}), 429

    # Goalkeeper randomly picks a direction
    keeper_direction = random.choice(['left', 'center', 'right'])
    scored = direction != keeper_direction

    coins_earned = 0
    if scored:
        coins_earned = random.choice([5, 10, 15, 20])
        cursor.execute("UPDATE players SET coins = coins + ? WHERE player_id = ?", (coins_earned, player_id))
        cursor.execute(
            "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, ?, '射門得分獎勵')",
            (player_id, coins_earned)
        )
    else:
        cursor.execute(
            "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, 0, '射門未進')",
            (player_id,)
        )

    conn.commit()
    remaining = 3 - today_count - 1
    conn.close()

    return jsonify({
        'scored': scored,
        'keeper_direction': keeper_direction,
        'player_direction': direction,
        'coins_earned': coins_earned,
        'remaining': remaining,
    })


@app.route('/api/game/match3-reward', methods=['POST'])
def match3_reward():
    """Match-3 game reward based on score (3 times per day)"""
    data = request.json
    player_id = data.get('player_id', '').strip()
    score = data.get('score', 0)
    reward = data.get('reward', 0)

    if not player_id:
        return jsonify({'error': '資料不完整'}), 400

    conn = get_db()
    cursor = conn.cursor()

    # Check daily limit (3 times per day)
    today = datetime.now().strftime('%Y-%m-%d')
    today_count = cursor.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason LIKE '%消消樂%' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]

    if today_count >= 3:
        conn.close()
        return jsonify({'error': '今日遊玩次數已用完（每日 3 次），明天再來吧！', 'remaining': 0}), 429

    # Award coins based on score
    if reward > 0:
        cursor.execute("UPDATE players SET coins = coins + ? WHERE player_id = ?", (reward, player_id))
        cursor.execute(
            "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, ?, ?)",
            (player_id, reward, f'足球消消樂獎勵 (分數: {score})')
        )
    else:
        cursor.execute(
            "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, 0, ?)",
            (player_id, f'足球消消樂 (分數: {score})')
        )

    conn.commit()
    remaining = 3 - today_count - 1
    conn.close()

    return jsonify({
        'success': True,
        'score': score,
        'reward': reward,
        'remaining': remaining,
        'message': f'獲得 {reward} 足球金幣！' if reward > 0 else '再接再厲！'
    })


@app.route('/api/game/match3-status/<string:player_id>', methods=['GET'])
def match3_status(player_id):
    """Get remaining match-3 games for today"""
    conn = get_db()
    today = datetime.now().strftime('%Y-%m-%d')
    today_count = conn.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason LIKE '%消消樂%' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]
    conn.close()
    return jsonify({'remaining': max(0, 3 - today_count), 'used': today_count})


@app.route('/api/game/remaining/<string:player_id>', methods=['GET'])
def get_remaining_kicks(player_id):
    """Get remaining kicks for today"""
    conn = get_db()
    today = datetime.now().strftime('%Y-%m-%d')
    today_count = conn.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason LIKE '%射門%' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]
    conn.close()
    return jsonify({'remaining': max(0, 3 - today_count), 'used': today_count})


@app.route('/api/game/coin-logs', methods=['GET'])
def get_coin_logs():
    """Get all coin logs (admin)"""
    conn = get_db()
    logs = conn.execute('''
        SELECT * FROM coin_logs ORDER BY created_at DESC
    ''').fetchall()
    conn.close()
    return jsonify([dict(l) for l in logs])


@app.route('/api/game/reset-kicks', methods=['POST'])
def reset_kicks():
    """Reset daily kicks for a player or all players (admin)"""
    data = request.json
    player_id = data.get('player_id', '').strip()
    reset_all = data.get('reset_all', False)

    conn = get_db()
    today = datetime.now().strftime('%Y-%m-%d')

    if reset_all:
        conn.execute(
            "DELETE FROM coin_logs WHERE reason LIKE '%射門%' AND created_at LIKE ?",
            (f'{today}%',)
        )
    elif player_id:
        conn.execute(
            "DELETE FROM coin_logs WHERE player_id = ? AND reason LIKE '%射門%' AND created_at LIKE ?",
            (player_id, f'{today}%')
        )
    else:
        conn.close()
        return jsonify({'error': '請提供玩家 ID 或選擇重置全部'}), 400

    conn.commit()
    conn.close()
    return jsonify({'success': True})


@app.route('/api/game/grant-kicks', methods=['POST'])
def grant_kicks():
    """Grant extra kicks to a player - resets their today count to allow more plays"""
    data = request.json
    player_id = data.get('player_id', '').strip()
    extra = data.get('extra', 0)

    if not player_id or extra <= 0:
        return jsonify({'error': '資料不完整'}), 400

    conn = get_db()
    today = datetime.now().strftime('%Y-%m-%d')

    # Delete today's kick logs to free up slots
    # Get IDs of today's kick logs, delete up to `extra` of them
    ids = conn.execute(
        "SELECT id FROM coin_logs WHERE player_id = ? AND reason LIKE '%射門%' AND created_at LIKE ? ORDER BY id ASC LIMIT ?",
        (player_id, f'{today}%', extra)
    ).fetchall()

    for row in ids:
        conn.execute("DELETE FROM coin_logs WHERE id = ?", (row['id'],))

    conn.commit()

    # Return new remaining
    new_count = conn.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE player_id = ? AND reason LIKE '%射門%' AND created_at LIKE ?",
        (player_id, f'{today}%')
    ).fetchone()[0]
    conn.close()

    return jsonify({'success': True, 'remaining': max(0, 3 - new_count)})


@app.route('/api/game/coins/<string:player_id>', methods=['GET'])
def get_coins(player_id):
    """Get player coin balance"""
    conn = get_db()
    player = conn.execute("SELECT coins FROM players WHERE player_id = ?", (player_id,)).fetchone()
    conn.close()
    if not player:
        return jsonify({'coins': 0})
    return jsonify({'coins': player['coins']})


# ===== Rewards API =====
@app.route('/api/rewards', methods=['GET'])
def get_rewards():
    conn = get_db()
    rewards = conn.execute("SELECT * FROM rewards WHERE is_active = 1").fetchall()
    conn.close()
    return jsonify([dict(r) for r in rewards])


@app.route('/api/rewards/claim', methods=['POST'])
def claim_reward():
    data = request.json
    player_id = data.get('player_id', '').strip()
    reward_id = data.get('reward_id')

    if not player_id or not reward_id:
        return jsonify({'error': '資料不完整'}), 400

    conn = get_db()
    cursor = conn.cursor()

    player = cursor.execute("SELECT coins FROM players WHERE player_id = ?", (player_id,)).fetchone()
    reward = cursor.execute("SELECT * FROM rewards WHERE id = ? AND is_active = 1", (reward_id,)).fetchone()

    if not player:
        conn.close()
        return jsonify({'error': '玩家不存在'}), 404
    if not reward:
        conn.close()
        return jsonify({'error': '獎品不存在'}), 404
    if player['coins'] < reward['cost']:
        conn.close()
        return jsonify({'error': '金幣不足'}), 400

    # Deduct coins
    cursor.execute("UPDATE players SET coins = coins - ? WHERE player_id = ?", (reward['cost'], player_id))
    cursor.execute(
        "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, ?, ?)",
        (player_id, -reward['cost'], f"兌換獎品：{reward['name']}")
    )
    cursor.execute(
        "INSERT INTO reward_claims (player_id, reward_id) VALUES (?, ?)",
        (player_id, reward_id)
    )
    conn.commit()

    new_coins = cursor.execute("SELECT coins FROM players WHERE player_id = ?", (player_id,)).fetchone()['coins']
    conn.close()
    return jsonify({'success': True, 'new_coins': new_coins, 'reward_name': reward['name']})


# ===== Rewards Management API (Admin) =====
@app.route('/api/rewards/<int:reward_id>', methods=['GET'])
def get_reward(reward_id):
    """Get single reward details"""
    conn = get_db()
    reward = conn.execute("SELECT * FROM rewards WHERE id = ?", (reward_id,)).fetchone()
    conn.close()
    if not reward:
        return jsonify({'error': '獎品不存在'}), 404
    return jsonify(dict(reward))


@app.route('/api/rewards', methods=['POST'])
def create_reward():
    """Create new reward"""
    data = request.json
    name = data.get('name', '').strip()
    cost = data.get('cost', 0)
    image = data.get('image', '🎁')
    stock = data.get('stock', -1)
    is_active = data.get('is_active', 1)

    if not name or cost <= 0:
        return jsonify({'error': '請填寫獎品名稱和所需金幣'}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO rewards (name, cost, image, stock, is_active) VALUES (?, ?, ?, ?, ?)",
        (name, cost, image, stock, is_active)
    )
    conn.commit()
    reward_id = cursor.lastrowid
    conn.close()
    return jsonify({'success': True, 'id': reward_id})


@app.route('/api/rewards/<int:reward_id>', methods=['PUT'])
def update_reward(reward_id):
    """Update reward"""
    data = request.json
    name = data.get('name', '').strip()
    cost = data.get('cost', 0)
    image = data.get('image', '🎁')
    stock = data.get('stock', -1)
    is_active = data.get('is_active', 1)

    if not name or cost <= 0:
        return jsonify({'error': '請填寫獎品名稱和所需金幣'}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE rewards SET name = ?, cost = ?, image = ?, stock = ?, is_active = ? WHERE id = ?",
        (name, cost, image, stock, is_active, reward_id)
    )
    conn.commit()
    conn.close()
    return jsonify({'success': True})


@app.route('/api/rewards/<int:reward_id>', methods=['DELETE'])
def delete_reward(reward_id):
    """Delete reward"""
    conn = get_db()
    conn.execute("DELETE FROM rewards WHERE id = ?", (reward_id,))
    conn.commit()
    conn.close()
    return jsonify({'success': True})


@app.route('/api/rewards/claims', methods=['GET'])
def get_reward_claims():
    """Get all reward claims history"""
    conn = get_db()
    claims = conn.execute('''
        SELECT rc.*, r.name as reward_name, r.cost
        FROM reward_claims rc
        JOIN rewards r ON rc.reward_id = r.id
        ORDER BY rc.created_at DESC
        LIMIT 100
    ''').fetchall()
    conn.close()
    return jsonify([dict(c) for c in claims])


# ===== Leaderboard Rewards API =====
def init_leaderboard_rewards_table():
    """Initialize leaderboard rewards table"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS leaderboard_rewards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            rank_start INTEGER NOT NULL,
            rank_end INTEGER NOT NULL,
            name TEXT NOT NULL,
            coins INTEGER NOT NULL,
            icon TEXT DEFAULT '🏆',
            is_active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT (datetime('now', 'localtime'))
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS leaderboard_distributions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_id TEXT NOT NULL,
            rank INTEGER NOT NULL,
            reward_name TEXT NOT NULL,
            coins INTEGER NOT NULL,
            created_at TEXT DEFAULT (datetime('now', 'localtime'))
        )
    ''')
    conn.commit()
    conn.close()


@app.route('/api/leaderboard-rewards', methods=['GET'])
def get_leaderboard_rewards():
    """Get all leaderboard rewards"""
    init_leaderboard_rewards_table()
    conn = get_db()
    rewards = conn.execute(
        "SELECT * FROM leaderboard_rewards ORDER BY rank_start ASC"
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rewards])


@app.route('/api/leaderboard-rewards/<int:reward_id>', methods=['GET'])
def get_leaderboard_reward(reward_id):
    """Get single leaderboard reward"""
    init_leaderboard_rewards_table()
    conn = get_db()
    reward = conn.execute(
        "SELECT * FROM leaderboard_rewards WHERE id = ?", (reward_id,)
    ).fetchone()
    conn.close()
    if not reward:
        return jsonify({'error': '獎勵不存在'}), 404
    return jsonify(dict(reward))


@app.route('/api/leaderboard-rewards', methods=['POST'])
def create_leaderboard_reward():
    """Create new leaderboard reward"""
    init_leaderboard_rewards_table()
    data = request.json
    rank_start = data.get('rank_start', 0)
    rank_end = data.get('rank_end', 0)
    name = data.get('name', '').strip()
    coins = data.get('coins', 0)
    icon = data.get('icon', '🏆')
    is_active = data.get('is_active', 1)

    if not name or rank_start <= 0 or rank_end <= 0 or coins < 0:
        return jsonify({'error': '請填寫所有必填欄位'}), 400

    if rank_start > rank_end:
        return jsonify({'error': '排名範圍起始不能大於結束'}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO leaderboard_rewards (rank_start, rank_end, name, coins, icon, is_active) VALUES (?, ?, ?, ?, ?, ?)",
        (rank_start, rank_end, name, coins, icon, is_active)
    )
    conn.commit()
    reward_id = cursor.lastrowid
    conn.close()
    return jsonify({'success': True, 'id': reward_id})


@app.route('/api/leaderboard-rewards/<int:reward_id>', methods=['PUT'])
def update_leaderboard_reward(reward_id):
    """Update leaderboard reward"""
    init_leaderboard_rewards_table()
    data = request.json
    rank_start = data.get('rank_start', 0)
    rank_end = data.get('rank_end', 0)
    name = data.get('name', '').strip()
    coins = data.get('coins', 0)
    icon = data.get('icon', '🏆')
    is_active = data.get('is_active', 1)

    if not name or rank_start <= 0 or rank_end <= 0 or coins < 0:
        return jsonify({'error': '請填寫所有必填欄位'}), 400

    if rank_start > rank_end:
        return jsonify({'error': '排名範圍起始不能大於結束'}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE leaderboard_rewards SET rank_start = ?, rank_end = ?, name = ?, coins = ?, icon = ?, is_active = ? WHERE id = ?",
        (rank_start, rank_end, name, coins, icon, is_active, reward_id)
    )
    conn.commit()
    conn.close()
    return jsonify({'success': True})


@app.route('/api/leaderboard-rewards/<int:reward_id>', methods=['DELETE'])
def delete_leaderboard_reward(reward_id):
    """Delete leaderboard reward"""
    init_leaderboard_rewards_table()
    conn = get_db()
    conn.execute("DELETE FROM leaderboard_rewards WHERE id = ?", (reward_id,))
    conn.commit()
    conn.close()
    return jsonify({'success': True})


@app.route('/api/leaderboard-rewards/distribute', methods=['POST'])
def distribute_leaderboard_rewards():
    """Distribute leaderboard rewards to players"""
    init_leaderboard_rewards_table()
    data = request.json
    date = data.get('date', '')

    if not date:
        return jsonify({'error': '請選擇發放日期'}), 400

    conn = get_db()
    cursor = conn.cursor()

    # Get active rewards
    rewards = cursor.execute(
        "SELECT * FROM leaderboard_rewards WHERE is_active = 1 ORDER BY rank_start ASC"
    ).fetchall()

    if not rewards:
        conn.close()
        return jsonify({'error': '尚無啟用的獎勵設定'}), 400

    # Get leaderboard (sorted by wins)
    leaderboard = cursor.execute('''
        SELECT player_id, COUNT(*) as total_bets,
            SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) as wins
        FROM bets GROUP BY player_id
        ORDER BY wins DESC, total_bets ASC
    ''').fetchall()

    if not leaderboard:
        conn.close()
        return jsonify({'error': '尚無排行榜資料'}), 400

    # Distribute rewards
    distributed_count = 0
    total_coins = 0

    for idx, player in enumerate(leaderboard):
        rank = idx + 1
        player_id = player['player_id']

        # Find matching reward
        for reward in rewards:
            if reward['rank_start'] <= rank <= reward['rank_end']:
                # Grant coins
                cursor.execute(
                    "UPDATE players SET coins = coins + ? WHERE player_id = ?",
                    (reward['coins'], player_id)
                )
                cursor.execute(
                    "INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, ?, ?)",
                    (player_id, reward['coins'], f"排行榜獎勵：{reward['name']} (第{rank}名)")
                )
                cursor.execute(
                    "INSERT INTO leaderboard_distributions (player_id, rank, reward_name, coins) VALUES (?, ?, ?, ?)",
                    (player_id, rank, reward['name'], reward['coins'])
                )
                distributed_count += 1
                total_coins += reward['coins']
                break

    conn.commit()
    conn.close()

    return jsonify({
        'success': True,
        'count': distributed_count,
        'total_coins': total_coins
    })


@app.route('/api/leaderboard-rewards/distributions', methods=['GET'])
def get_leaderboard_distributions():
    """Get leaderboard distribution history"""
    init_leaderboard_rewards_table()
    conn = get_db()
    distributions = conn.execute(
        "SELECT * FROM leaderboard_distributions ORDER BY created_at DESC LIMIT 100"
    ).fetchall()
    conn.close()
    return jsonify([dict(d) for d in distributions])


if __name__ == '__main__':
    init_db()
    init_leaderboard_rewards_table()
    print("=" * 50)
    print("  GoalBet Server Running")
    print("  前台: http://localhost:5000")
    print("  後台: http://localhost:5000/admin.html")
    print("=" * 50)
    # Cloud deployment: Use PORT from environment variable
    port = int(os.environ.get('PORT', 5000))
    # Use debug=False in production
    debug = os.environ.get('FLASK_ENV', 'production') != 'production'
    app.run(debug=debug, port=port, host='0.0.0.0')
