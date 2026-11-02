import json

with open('d:/research/diamond-intelligence-next/storage/clarity_export.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for m in data:
    name = m.get('metricName')
    info = m.get('information', [])
    if info:
        print(f"--- Metric: {name} ---")
        print("Sample item keys:", list(info[0].keys()))
        print("Sample item:", info[0])
