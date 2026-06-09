import sqlite3

conn = sqlite3.connect('goalbet.db')

# England -> use UK flag (widely supported)
conn.execute("UPDATE matches SET flag_a = ? WHERE team_a = ?", ('🇬🇧', '英格蘭'))
conn.execute("UPDATE matches SET flag_b = ? WHERE team_b = ?", ('🇬🇧', '英格蘭'))

# Scotland -> use blue flag or just text
conn.execute("UPDATE matches SET flag_a = ? WHERE team_a = ?", ('🏴', '蘇格蘭'))
conn.execute("UPDATE matches SET flag_b = ? WHERE team_b = ?", ('🏴', '蘇格蘭'))

conn.commit()
print(f"Updated {conn.total_changes} rows")
conn.close()
