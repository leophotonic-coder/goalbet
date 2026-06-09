import sqlite3

conn = sqlite3.connect('goalbet.db')
cursor = conn.cursor()

# Country code mapping
country_codes = {
    '墨西哥': 'MX', '南非': 'ZA', '韓國': 'KR', '捷克': 'CZ',
    '加拿大': 'CA', '波士尼亞': 'BA', '美國': 'US', '巴拉圭': 'PY',
    '卡達': 'QA', '瑞士': 'CH', '巴西': 'BR', '摩洛哥': 'MA',
    '海地': 'HT', '蘇格蘭': 'SCO', '澳洲': 'AU', '土耳其': 'TR',
    '德國': 'DE', '乘拉索': 'CW', '荷蘭': 'NL', '日本': 'JP',
    '乘牙海岸': 'CI', '象牙海岸': 'CI', '厄瓜多': 'EC', '突尼西亞': 'TN', '瑞典': 'SE',
    '西班牙': 'ES', '乘德角': 'CV', '比利時': 'BE', '埃及': 'EG',
    '沙烏地阿拉伯': 'SA', '烏拉圭': 'UY', '伊朗': 'IR', '紐西蘭': 'NZ',
    '法國': 'FR', '塞內加爾': 'SN', '挪威': 'NO', '伊拉克': 'IQ',
    '阿根廷': 'AR', '阿爾及利亞': 'DZ', '奧地利': 'AT', '約旦': 'JO',
    '葡萄牙': 'PT', '剛果民主': 'CD', '英格蘭': 'ENG', '克羅埃西亞': 'HR',
    '迦納': 'GH', '巴拿馬': 'PA', '烏茲別克': 'UZ', '哥倫比亞': 'CO',
}

# Update all matches
matches = cursor.execute("SELECT id, team_a, team_b FROM matches").fetchall()
for m in matches:
    mid, ta, tb = m
    code_a = country_codes.get(ta, '??')
    code_b = country_codes.get(tb, '??')
    cursor.execute("UPDATE matches SET flag_a = ?, flag_b = ? WHERE id = ?", (code_a, code_b, mid))

conn.commit()
print(f"Updated {conn.total_changes} rows to use country codes")
conn.close()
