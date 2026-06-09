import sqlite3

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# Get all matches with problematic flags
matches = cursor.execute("SELECT id, flag_a, flag_b, team_a, team_b FROM matches").fetchall()

for m in matches:
    mid, fa, fb, ta, tb = m
    new_fa = fa
    new_fb = fb
    
    if ta == '英格蘭' or (fa and '\U000E0065' in fa):
        new_fa = '🏴️ENG'
    if tb == '英格蘭' or (fb and '\U000E0065' in fb):
        new_fb = '🏴️ENG'
    if ta == '蘇格蘭' or (fa and '\U000E0073\U000E0063' in fa):
        new_fa = '🏴️SCO'
    if tb == '蘇格蘭' or (fb and '\U000E0073\U000E0063' in fb):
        new_fb = '🏴️SCO'
    
    if new_fa != fa or new_fb != fb:
        cursor.execute("UPDATE matches SET flag_a = ?, flag_b = ? WHERE id = ?", (new_fa, new_fb, mid))
        print(f"Fixed: {ta} vs {tb}")

conn.commit()
conn.close()
print("Done!")
