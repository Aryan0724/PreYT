import json

with open('d:/research/diamond-intelligence-next/storage/clarity_export.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

metrics = {m['metricName']: m['information'] for m in data}

print("==================================================================")
print("             MICROSOFT CLARITY 72-HOUR INSIGHTS AUDIT             ")
print("==================================================================")

# 1. Total Overview
traffic_rows = metrics.get('Traffic', [])
total_sessions = sum(t.get('totalSessionCount', 0) for t in traffic_rows)
total_users = sum(t.get('distinctUserCount', 0) for t in traffic_rows)
print(f"Total Sessions Captured: {total_sessions}")
print(f"Total Distinct Users:    {total_users}")

# 2. Top Visited Pages
print("\n--- [A] TRAFFIC & ENGAGEMENT BY PAGE ---")
sorted_traffic = sorted(traffic_rows, key=lambda x: x.get('totalSessionCount', 0), reverse=True)
for t in sorted_traffic[:12]:
    url = t.get('Url')
    dev = t.get('Device')
    sess = t.get('totalSessionCount', 0)
    users = t.get('distinctUserCount', 0)
    print(f"  • {url} [{dev}]: {sess} sessions, {users} distinct users")

# 3. Dead Clicks (Crucial: User clicked something thinking it worked, but it didn't)
print("\n--- [B] DEAD CLICKS (Where users click expecting something to happen) ---")
dead_rows = [x for x in metrics.get('DeadClickCount', []) if x.get('subTotal', 0) > 0]
for d in sorted(dead_rows, key=lambda x: x.get('subTotal', 0), reverse=True):
    print(f"  • {d.get('Url')} [{d.get('Device')}]: {d.get('subTotal')} dead clicks across {d.get('sessionsCount')} sessions ({d.get('sessionsWithMetricPercentage')}% of visitors)")

# 4. Quickbacks (Drop-offs / Immediate Bounces)
print("\n--- [C] QUICKBACKS (Pages where users felt lost and hit 'Back') ---")
quick_rows = [x for x in metrics.get('QuickbackClick', []) if x.get('subTotal', 0) > 0]
for q in sorted(quick_rows, key=lambda x: x.get('subTotal', 0), reverse=True):
    print(f"  • {q.get('Url')} [{q.get('Device')}]: {q.get('subTotal')} quick backs across {q.get('sessionsCount')} sessions")

# 5. Rage Clicks
print("\n--- [D] RAGE CLICKS (Rapid repeated clicking in anger/frustration) ---")
rage_rows = [x for x in metrics.get('RageClickCount', []) if x.get('subTotal', 0) > 0]
for r in sorted(rage_rows, key=lambda x: x.get('subTotal', 0), reverse=True):
    print(f"  • {r.get('Url')} [{r.get('Device')}]: {r.get('subTotal')} rage clicks")

# 6. Active Engagement Time
print("\n--- [E] TIME SPENT (Active Engagement) ---")
eng_rows = [x for x in metrics.get('EngagementTime', []) if x.get('activeTime', 0) > 0]
for e in sorted(eng_rows, key=lambda x: x.get('activeTime', 0), reverse=True)[:10]:
    print(f"  • {e.get('Url')} [{e.get('Device')}]: {e.get('activeTime')}s active time (total {e.get('totalTime')}s)")

# 7. Scroll Depth
print("\n--- [F] SCROLL DEPTH ---")
scroll_rows = metrics.get('ScrollDepth', [])
for s in sorted(scroll_rows, key=lambda x: x.get('averageScrollDepth', 0), reverse=True)[:10]:
    print(f"  • {s.get('Url')} [{s.get('Device')}]: {s.get('averageScrollDepth')}% avg scroll depth")
