import os

terms_file = os.path.join("app", "legal", "terms", "page.tsx")
with open(terms_file, "r", encoding="utf-8") as f:
    content = f.read()

target = '''                <li>By connecting your YouTube channel or authenticating through Google, you agree to comply with the <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">YouTube Terms of Service</a> and YouTube Community Guidelines.</li>'''

replacement = '''                <li><strong>Authorization of YouTube API Use:</strong> You explicitly authorize PreYT to use the official YouTube Data API on your behalf. All YouTube content displayed in PreYT (videos, thumbnails, descriptions) is under YouTube LLC\\'s copyright; PreYT does not claim any ownership of third-party YouTube media. PreYT\\'s use of YouTube data is strictly subject to the <a href="https://developers.google.com/youtube/terms" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">YouTube API Services Terms of Service</a>.</li>
                <li><strong>Compliance with YouTube Developer Policies:</strong> By connecting your YouTube channel or authenticating through Google, you agree to comply with the <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">YouTube Terms of Service</a>, <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">Google Privacy Policy</a>, and YouTube Community Guidelines.</li>'''

content = content.replace(target, replacement)

with open(terms_file, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] app/legal/terms/page.tsx updated with exact mandatory YouTube API Terms clause.")
