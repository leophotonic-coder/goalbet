"""
Convert match times from ET (UTC-4) to UTC for proper timezone handling.
The original schedule from Fox Sports was in US Eastern Time.
"""
import sqlite3
from datetime import datetime, timedelta

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

matches = cursor.execute("SELECT id, match_time FROM matches").fetchall()

for m in matches:
    mid, mt = m
    # Parse the ET time
    try:
        dt = datetime.strptime(mt, '%Y-%m-%d %H:%M')
    except:
        try:
            dt = datetime.strptime(mt, '%Y-%m-%dT%H:%M')
        except:
            continue
    
    # Convert ET (UTC-4) to UTC by adding 4 hours
    utc_dt = dt + timedelta(hours=4)
    new_time = utc_dt.strftime('%Y-%m-%d %H:%M')
    
    cursor.execute("UPDATE matches SET match_time = ? WHERE id = ?", (new_time, mid))

conn.commit()
print(f"Converted {len(matches)} match times from ET to UTC")
conn.close()
