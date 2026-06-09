try:
    with open('server.py', 'r', encoding='utf-8') as f:
        code = f.read()
    compile(code, 'server.py', 'exec')
    print("✓ No syntax errors found")
except SyntaxError as e:
    print(f"✗ Syntax Error: {e}")
    print(f"  Line {e.lineno}: {e.text}")
    print(f"  {' ' * (e.offset - 1)}^")
