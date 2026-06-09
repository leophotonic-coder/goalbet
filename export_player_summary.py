"""Export player summary: total bet amount, wins, and settlement payout"""
import sqlite3

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

results = cursor.execute('''
    SELECT 
        p.player_id,
        p.coins as 目前餘額,
        COALESCE(SUM(b.amount), 0) as 總押注量,
        COALESCE(SUM(CASE WHEN b.result = 'win' THEN b.amount ELSE 0 END), 0) as 贏的押注量,
        COALESCE(SUM(CASE WHEN b.result = 'lose' THEN b.amount ELSE 0 END), 0) as 輸的押注量,
        COUNT(b.id) as 總押注次數,
        SUM(CASE WHEN b.result = 'win' THEN 1 ELSE 0 END) as 贏的次數,
        SUM(CASE WHEN b.result = 'lose' THEN 1 ELSE 0 END) as 輸的次數,
        SUM(CASE WHEN b.result = 'pending' THEN 1 ELSE 0 END) as 等待中,
        COALESCE((SELECT SUM(cl.amount) FROM coin_logs cl WHERE cl.player_id = p.player_id AND cl.reason LIKE '%彩池獎金%'), 0) as 結算獲得金額,
        COALESCE((SELECT SUM(cl.amount) FROM coin_logs cl WHERE cl.player_id = p.player_id AND cl.reason LIKE '%射門%' AND cl.amount > 0), 0) as 射門獲得金額
    FROM players p
    LEFT JOIN bets b ON p.player_id = b.player_id
    GROUP BY p.player_id
    ORDER BY 結算獲得金額 DESC
''').fetchall()

cols = ['玩家ID', '目前餘額', '總押注量', '贏的押注量', '輸的押注量', '總押注次數', '贏的次數', '輸的次數', '等待中', '結算獲得金額', '射門獲得金額']

# Write CSV
with open('export/player_summary.csv', 'w', encoding='utf-8-sig') as f:
    f.write(','.join(cols) + '\n')
    for row in results:
        line = ','.join([f'"{v}"' for v in row])
        f.write(line + '\n')

print("欄位說明：")
print("  總押注量 = 該玩家所有押注金幣加總")
print("  贏的押注量 = 押對的那些注的金額加總")
print("  輸的押注量 = 押錯的那些注的金額加總")
print("  結算獲得金額 = 彩池分配實際拿到的金幣")
print("  射門獲得金額 = 射門遊戲累計獲得")
print()

# Print table
print(f"{'玩家ID':<12} {'餘額':>6} {'總押注':>7} {'贏注':>6} {'輸注':>6} {'結算獲得':>8} {'射門獲得':>8}")
print("-" * 70)
for row in results:
    print(f"{row[0]:<12} {row[1]:>6} {row[2]:>7} {row[3]:>6} {row[4]:>6} {row[9]:>8} {row[10]:>8}")

print(f"\n✅ 已匯出至 export/player_summary.csv")
conn.close()
