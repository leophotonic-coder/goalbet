"""Add amount column to bets table for parimutuel pool system"""
import sqlite3

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# Check if amount column exists
columns = [col[1] for col in cursor.execute("PRAGMA table_info(bets)").fetchall()]
if 'amount' not in columns:
    cursor.execute("ALTER TABLE bets ADD COLUMN amount INTEGER DEFAULT 100")
    # Set existing bets to random amounts
    import random
    bets = cursor.execute("SELECT id FROM bets").fetchall()
    for b in bets:
        cursor.execute("UPDATE bets SET amount = ? WHERE id = ?", (random.choice([50, 100, 150, 200, 300]), b[0]))
    conn.commit()
    print(f"Added amount column, updated {len(bets)} existing bets")
else:
    print("amount column already exists")

conn.close()
