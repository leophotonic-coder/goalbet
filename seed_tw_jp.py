import sqlite3
import random

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# Find the Taiwan vs Japan match
match = cursor.execute("SELECT id, team_a, team_b FROM matches WHERE team_a = '台灣' AND team_b = '日本'").fetchone()
if not match:
    print("找不到台灣 vs 日本的比賽！")
    conn.close()
    exit()

match_id = match[0]
team_a = match[1]  # 台灣
team_b = match[2]  # 日本
print(f"找到比賽 #{match_id}: {team_a} vs {team_b}")

# Create 20 new players
new_players = []
for i in range(20):
    player_id = str(random.randint(10000000, 99999999))
    try:
        cursor.execute("INSERT INTO players (player_id, password, coins) VALUES (?, ?, ?)",
                       (player_id, '1234', random.randint(500, 2000)))
        new_players.append(player_id)
    except:
        pass

print(f"建立了 {len(new_players)} 名新玩家")

# Each player bets on either Taiwan or Japan
for p in new_players:
    pick = random.choice([team_a, team_b])
    amount = random.choice([50, 100, 150, 200, 300, 500])
    
    cursor.execute(
        "INSERT INTO bets (player_id, match_id, pick, amount, result) VALUES (?, ?, ?, ?, 'pending')",
        (p, match_id, pick, amount)
    )
    # Deduct coins
    cursor.execute("UPDATE players SET coins = coins - ? WHERE player_id = ?", (amount, p))
    cursor.execute("INSERT INTO coin_logs (player_id, amount, reason) VALUES (?, ?, ?)",
                   (p, -amount, f'押注 {pick} (比賽 #{match_id})'))

conn.commit()

# Show stats
stats = cursor.execute('''
    SELECT pick, COUNT(*) as cnt, SUM(amount) as total 
    FROM bets WHERE match_id = ? GROUP BY pick
''', (match_id,)).fetchall()

print("\n=== 押注統計 ===")
for s in stats:
    print(f"  {s[0]}: {s[1]} 人, {s[2]} 金幣")

total = cursor.execute("SELECT SUM(amount) FROM bets WHERE match_id = ?", (match_id,)).fetchone()[0]
print(f"  彩池總額: {total} 金幣")

conn.close()
print("\nDone!")
