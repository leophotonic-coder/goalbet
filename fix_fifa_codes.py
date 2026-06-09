import sqlite3

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# FIFA 3-letter codes
fifa_codes = {
    '墨西哥': 'MEX', '南非': 'RSA', '韓國': 'KOR', '捷克': 'CZE',
    '加拿大': 'CAN', '波士尼亞': 'BIH', '美國': 'USA', '巴拉圭': 'PAR',
    '卡達': 'QAT', '瑞士': 'SUI', '巴西': 'BRA', '摩洛哥': 'MAR',
    '海地': 'HAI', '蘇格蘭': 'SCO', '澳洲': 'AUS', '土耳其': 'TUR',
    '德國': 'GER', '乘拉索': 'CUW', '荷蘭': 'NED', '日本': 'JPN',
    '乘牙海岸': 'CIV', '象牙海岸': 'CIV', '厄瓜多': 'ECU', '突尼西亞': 'TUN', '瑞典': 'SWE',
    '西班牙': 'ESP', '乘德角': 'CPV', '比利時': 'BEL', '埃及': 'EGY',
    '沙烏地阿拉伯': 'KSA', '烏拉圭': 'URU', '伊朗': 'IRN', '紐西蘭': 'NZL',
    '法國': 'FRA', '塞內加爾': 'SEN', '挪威': 'NOR', '伊拉克': 'IRQ',
    '阿根廷': 'ARG', '阿爾及利亞': 'ALG', '奧地利': 'AUT', '約旦': 'JOR',
    '葡萄牙': 'POR', '剛果民主': 'COD', '英格蘭': 'ENG', '克羅埃西亞': 'CRO',
    '迦納': 'GHA', '巴拿馬': 'PAN', '烏茲別克': 'UZB', '哥倫比亞': 'COL',
    '台灣': 'TPE',
}

matches = cursor.execute("SELECT id, team_a, team_b FROM matches").fetchall()
updated = 0
for m in matches:
    mid, ta, tb = m
    code_a = fifa_codes.get(ta, '???')
    code_b = fifa_codes.get(tb, '???')
    cursor.execute("UPDATE matches SET flag_a = ?, flag_b = ? WHERE id = ?", (code_a, code_b, mid))
    updated += 1

conn.commit()
print(f"Updated {updated} matches to FIFA codes")
conn.close()
