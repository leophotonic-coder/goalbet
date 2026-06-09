"""Export all SQLite tables to CSV files (Excel compatible with BOM)"""
import sqlite3
import os

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# Create export folder
os.makedirs('export', exist_ok=True)

tables = cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name != 'sqlite_sequence' ORDER BY name").fetchall()

for t in tables:
    name = t[0]
    rows = cursor.execute(f"SELECT * FROM {name}").fetchall()
    cols = [desc[1] for desc in cursor.execute(f"PRAGMA table_info({name})").fetchall()]
    
    # Write CSV with BOM for Excel
    filepath = f"export/{name}.csv"
    with open(filepath, 'w', encoding='utf-8-sig') as f:
        f.write(','.join(cols) + '\n')
        for row in rows:
            line = ','.join([f'"{str(v)}"' if v is not None else '""' for v in row])
            f.write(line + '\n')
    
    print(f"✅ {name}.csv — {len(rows)} 筆")

conn.close()
print(f"\n全部匯出完成！檔案在 export/ 資料夾")
