import sqlite3
import random

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# Get all players with non-numeric IDs
players = cursor.execute("SELECT player_id FROM players").fetchall()

for p in players:
    old_id = p[0]
    # Skip if already 8-9 digit numeric
    if old_id.isdigit() and 8 <= len(old_id) <= 9:
        continue
    
    # Generate new 8-digit numeric ID
    new_id = str(random.randint(10000000, 99999999))
    
    # Update player and all related records
    cursor.execute("UPDATE bets SET player_id = ? WHERE player_id = ?", (new_id, old_id))
    cursor.execute("UPDATE coin_logs SET player_id = ? WHERE player_id = ?", (new_id, old_id))
    cursor.execute("UPDATE players SET player_id = ? WHERE player_id = ?", (new_id, old_id))
    print(f"{old_id} -> {new_id}")

conn.commit()
print("Done!")
conn.close()
