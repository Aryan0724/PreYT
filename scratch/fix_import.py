import os

file_path = os.path.join("app", "dashboard", "analyze", "page.tsx")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'import React, { useState, Suspense } from "react"',
    'import React, { useState, useEffect, Suspense } from "react"',
    1
)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] Added useEffect import to app/dashboard/analyze/page.tsx")
