import sqlite3

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

tables = cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").fetchall()

for t in tables:
    name = t[0]
    cols = cursor.execute(f"PRAGMA table_info({name})").fetchall()
    print(f"\n{'='*60}")
    print(f"  TABLE: {name}")
    print(f"{'='*60}")
    print(f"  {'欄位名稱':<20} {'型別':<12} {'NULL':<6} {'預設值':<30} {'PK'}")
    print(f"  {'-'*20} {'-'*12} {'-'*6} {'-'*30} {'-'*3}")
    for c in cols:
        cid, col_name, col_type, not_null, default_val, pk = c
        null_str = 'NO' if not_null else 'YES'
        default_str = str(default_val) if default_val else ''
        pk_str = 'PK' if pk else ''
        print(f"  {col_name:<20} {col_type:<12} {null_str:<6} {default_str:<30} {pk_str}")

    # Row count
    count = cursor.execute(f"SELECT COUNT(*) FROM {name}").fetchone()[0]
    print(f"\n  目前資料筆數: {count}")

conn.close()
