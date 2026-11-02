import json

with open('d:/research/diamond-intelligence-next/storage/clarity_export.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

metrics = {m['metricName']: m['information'] for m in data}

print("=================================================================")
print("          MICROSOFT CLARITY LIVE TELEMETRY AUDIT REPORT          ")
print("=================================================================")

print("\n--- 1. RAGE CLICKS (Frustrated rapid clicks) ---")
rage = [x for x in metrics.get('RageClickCount', []) if x.get('subTotal', 0) > 0]
if rage:
    for r in sorted(rage, key=lambda x: x.get('subTotal', 0), reverse=True):
        print(f"  * {r.get('Url')} [{r.get('Device')}]: {r.get('subTotal')} rage clicks across {r.get('sessionsCount')} sessions")
else:
    print("  [OK] Zero rage clicks detected.")

print("\n--- 2. DEAD CLICKS (Clicking unclickable elements / expecting action) ---")
dead = [x for x in metrics.get('DeadClickCount', []) if x.get('subTotal', 0) > 0]
if dead:
    for d in sorted(dead, key=lambda x: x.get('subTotal', 0), reverse=True):
        pct = d.get('sessionsWithMetricPercentage', 0)
        print(f"  * {d.get('Url')} [{d.get('Device')}]: {d.get('subTotal')} dead clicks ({pct}% of sessions affected, {d.get('sessionsCount')} sessions)")
else:
    print("  [OK] Zero dead clicks detected.")

print("\n--- 3. SCRIPT ERRORS (Client-side JavaScript crashes) ---")
errors = [x for x in metrics.get('ScriptErrorCount', []) if x.get('subTotal', 0) > 0]
if errors:
    for e in sorted(errors, key=lambda x: x.get('subTotal', 0), reverse=True):
        pct = e.get('sessionsWithMetricPercentage', 0)
        print(f"  * {e.get('Url')} [{e.get('Device')}]: {e.get('subTotal')} JS errors ({pct}% of sessions affected, {e.get('sessionsCount')} sessions)")
else:
    print("  [OK] Zero script errors detected.")

print("\n--- 4. QUICK BACKS (Immediate bounce / user felt lost) ---")
quick = [x for x in metrics.get('QuickbackClick', []) if x.get('subTotal', 0) > 0]
if quick:
    for q in sorted(quick, key=lambda x: x.get('subTotal', 0), reverse=True):
        print(f"  * {q.get('Url')} [{q.get('Device')}]: {q.get('subTotal')} quick backs across {q.get('sessionsCount')} sessions")
else:
    print("  [OK] Zero quick backs detected.")

print("\n--- 5. EXCESSIVE SCROLL (Users frantically hunting for buttons/info) ---")
scroll = [x for x in metrics.get('ExcessiveScroll', []) if x.get('subTotal', 0) > 0]
if scroll:
    for s in sorted(scroll, key=lambda x: x.get('subTotal', 0), reverse=True):
        print(f"  * {s.get('Url')} [{s.get('Device')}]: {s.get('subTotal')} excessive scrolls across {s.get('sessionsCount')} sessions")
else:
    print("  [OK] Zero excessive scrolling detected.")

print("\n--- 6. ENGAGEMENT TIME (Active seconds spent by users) ---")
eng = metrics.get('EngagementTime', [])
for e in sorted(eng, key=lambda x: x.get('subTotal', 0), reverse=True)[:10]:
    if e.get('subTotal', 0) > 0:
        avg_time = round(e.get('subTotal', 0) / max(1, e.get('sessionsCount', 1)), 1)
        print(f"  * {e.get('Url')} [{e.get('Device')}]: total {e.get('subTotal')}s active time across {e.get('sessionsCount')} sessions (~{avg_time}s / session)")

print("\n--- 7. TOP TRAFFIC BY URL & DEVICE ---")
traffic = metrics.get('Traffic', [])
for t in sorted(traffic, key=lambda x: x.get('sessionsCount', 0), reverse=True)[:15]:
    print(f"  * {t.get('Url')} [{t.get('Device')}]: {t.get('sessionsCount')} sessions, {t.get('pagesViews')} views")
