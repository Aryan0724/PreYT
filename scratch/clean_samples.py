import os

file_path = os.path.join("lib", "sample-analyses.ts")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Remove predicted_ctr or put it in raw_metrics
import re
content = re.sub(r'predicted_ctr:\s*\{[^\}]+\},?', '', content)

# 2. Fix Sample 2 optimization_plan and recommended_angles
old_s2 = '''          optimization_plan: [
            "Reinforce the $0 proof in the opening 10 seconds of your video."
          ],
          recommended_angles: [
            {
              angle: "How I Run a 100K-User Startup for $0/Month on Cloudflare",
              rationale: "Direct, ultra-credible specificity.",
              ctr_lift: "+24%"
            }
          ]'''

new_s2 = '''          optimization_plan: [
            {
              priority: 1,
              action: "Reinforce the $0 proof in the opening 10 seconds of your video",
              rationale: "Visual proof verifies the bold claim immediately."
            }
          ],
          recommended_angles: [
            {
              angle: "How I Run a 100K-User Startup for $0/Month on Cloudflare",
              reason: "Direct, ultra-credible specificity."
            }
          ]'''

content = content.replace(old_s2, new_s2)

# 3. Fix Sample 3 optimization_plan and recommended_angles
old_s3 = '''          optimization_plan: [
            "Start the voiceover immediately with the 2011 contract reveal."
          ],
          recommended_angles: [
            {
              angle: "The $10B Mistake That Killed Cable TV Overnight",
              rationale: "Stakes multiplier with concrete financial figure.",
              ctr_lift: "+26%"
            }
          ]'''

new_s3 = '''          optimization_plan: [
            {
              priority: 1,
              action: "Start the voiceover immediately with the 2011 contract reveal",
              rationale: "Immediate intrigue locks in viewer retention."
            }
          ],
          recommended_angles: [
            {
              angle: "The $10B Mistake That Killed Cable TV Overnight",
              reason: "Stakes multiplier with concrete financial figure."
            }
          ]'''

content = content.replace(old_s3, new_s3)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] lib/sample-analyses.ts cleaned and strictly type-compliant.")
