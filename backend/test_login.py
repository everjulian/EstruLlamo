import urllib.request
import json

try:
    data = json.dumps({'email': 'alice@example.com', 'password': 'password123'}).encode('utf-8')
    req = urllib.request.Request('http://127.0.0.1:5000/api/auth/login', data=data, headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req) as response:
        print("STATUS:", response.status)
        print("RESPONSE:", response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("HTTP ERROR:", e.code)
    print("RESPONSE:", e.read().decode('utf-8'))
except Exception as e:
    print("ERROR:", repr(e))
