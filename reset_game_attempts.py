#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
重置今天所有玩家的足球遊戲次數
Reset today's penalty kick game attempts for all players
"""

import sqlite3
from datetime import datetime

def reset_today_attempts():
    conn = sqlite3.connect('goalbet.db')
    cursor = conn.cursor()
    
    # Get today's date
    today = datetime.now().strftime('%Y-%m-%d')
    
    # Check how many records will be deleted
    count = cursor.execute(
        "SELECT COUNT(*) FROM coin_logs WHERE reason LIKE '%射門%' AND created_at LIKE ?",
        (f'{today}%',)
    ).fetchone()[0]
    
    print(f"📊 今天的射門遊戲記錄數量: {count}")
    
    if count == 0:
        print("✓ 今天沒有射門遊戲記錄，無需重置")
        conn.close()
        return
    
    # Show affected players
    players = cursor.execute(
        "SELECT DISTINCT player_id FROM coin_logs WHERE reason LIKE '%射門%' AND created_at LIKE ?",
        (f'{today}%',)
    ).fetchall()
    
    print(f"👥 受影響的玩家數量: {len(players)}")
    print(f"   玩家 ID: {', '.join([p[0] for p in players])}")
    
    # Delete today's penalty kick records
    cursor.execute(
        "DELETE FROM coin_logs WHERE reason LIKE '%射門%' AND created_at LIKE ?",
        (f'{today}%',)
    )
    
    deleted_count = cursor.rowcount
    conn.commit()
    conn.close()
    
    print(f"\n✅ 成功刪除 {deleted_count} 筆記錄")
    print(f"✅ 所有玩家今天的射門遊戲次數已重置為 0/3")
    print(f"💡 玩家現在可以重新玩 3 次射門遊戲")

if __name__ == '__main__':
    print("=" * 60)
    print("  重置今天的足球遊戲次數")
    print("  Reset Today's Penalty Kick Game Attempts")
    print("=" * 60)
    print()
    
    try:
        reset_today_attempts()
    except Exception as e:
        print(f"❌ 錯誤: {e}")
    
    print()
    print("=" * 60)
