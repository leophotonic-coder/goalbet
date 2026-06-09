import sqlite3

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# 獲取所有不重複的國家名稱
teams = set()
for row in cursor.execute('SELECT team_a, team_b FROM matches'):
    teams.add(row[0])
    teams.add(row[1])

print("資料庫中的國家名稱：")
print("=" * 50)
for team in sorted(teams):
    print(f"  {team}")

print(f"\n總共 {len(teams)} 個國家")

conn.close()
