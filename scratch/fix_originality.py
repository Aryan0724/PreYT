import os

file_path = os.path.join("lib", "sample-analyses.ts")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Add recommendation to all originality objects in sample-analyses.ts
target = 'formula_description: "Unique compositional balance avoiding saturated packaging tropes."'
replacement = 'formula_description: "Unique compositional balance avoiding saturated packaging tropes.",\n          recommendation: "Strong visual separation from standard niche tropes."'

content = content.replace(target, replacement)

# Check if there are other originality blocks
target_2 = 'formula_description: "Focused primary subject, legible title typography, uncluttered background with clean perimeter."'
replacement_2 = 'formula_description: "Focused primary subject, legible title typography, uncluttered background with clean perimeter.",\n          recommendation: "High visual contrast ensures immediate subject recognition on mobile feeds."'

content = content.replace(target_2, replacement_2)

target_3 = 'formula_description: "Verified balance avoiding saturated finance clickbait tropes."'
replacement_3 = 'formula_description: "Verified balance avoiding saturated finance clickbait tropes.",\n          recommendation: "Clean high-credibility framing with verified proof badge."'

content = content.replace(target_3, replacement_3)

target_4 = 'formula_description: "Historical cinematic documentary layout avoiding over-edited clickbait tropes."'
replacement_4 = 'formula_description: "Historical cinematic documentary layout avoiding over-edited clickbait tropes.",\n          recommendation: "Cinematic depth and vintage contrast anchor viewer curiosity."'

content = content.replace(target_4, replacement_4)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] Added recommendation field to all originality instances in lib/sample-analyses.ts")
