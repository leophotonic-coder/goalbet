import sqlite3
import random
from datetime import datetime, timedelta

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# 10 players
players = [
    'GoalKing88', 'MesSi_Fan', 'CR7Forever', 'FootballGod',
    'WorldCup2026', 'PredictorX', 'LuckyStrike', 'GoldenBoot',
    'HattrickHero', 'PenaltyKing'
]

# Create players with passwords
for p in players:
    try:
        cursor.execute("INSERT INTO players (player_id, password, coins) VALUES (?, ?, ?)",
                       (p, '1234', random.randint(20, 150)))
    except:
        pass  # Already exists

# Get all match IDs
matches = cursor.execute("SELECT id, team_a, team_b FROM matches").fetchall()

# Each player bets on 5~10 random matches
for p in players:
    num_bets = random.randint(5, 10)
    chosen_matches = random.sample(matches, min(num_bets, len(matches)))

    for m in chosen_matches:
        match_id, team_a, team_b = m
        pick = random.choice([team_a, team_b])
        # Random time in the past few days
        days_ago = random.randint(0, 5)
        hours_ago = random.randint(0, 23)
        bet_time = (datetime.now() - timedelta(days=days_ago, hours=hours_ago)).strftime('%Y-%m-%d %H:%M:%S')

        try:
            cursor.execute(
                "INSERT INTO bets (player_id, match_id, pick, result, created_at) VALUES (?, ?, ?, 'pending', ?)",
                (p, match_id, pick, bet_time)
            )
        except:
            pass  # Duplicate bet

conn.commit()

# Count results
total_bets = cursor.execute("SELECT COUNT(*) FROM bets").fetchone()[0]
total_players = cursor.execute("SELECT COUNT(*) FROM players").fetchone()[0]
print(f"Done! {total_players} players, {total_bets} bets created.")

conn.close()
