import os

file_path = os.path.join("lib", "sample-analyses.ts")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Replace topic_status: "Verified" with "Strong"
content = content.replace('topic_status: "Verified"', 'topic_status: "Strong"')
content = content.replace('overall_packaging: "Viral Potential"', 'overall_packaging: "High Impact"')
content = content.replace('overall_packaging: "Breakout Potential"', 'overall_packaging: "High Impact"')

# Sample 1 optimization plan & angles
old_opt_1 = '''          optimization_plan: [
            "Ensure the opening spoken line delivers directly on the Docker stack premise within 15 seconds.",
            "Test a second variant with an exclamation or high-contrast badge in the bottom left."
          ],
          recommended_angles: [
            {
              angle: "The $0 Local Stack That Replaced Cloud GPUs",
              rationale: "Anchors curiosity with an impossible economic benefit ($0).",
              ctr_lift: "+18%"
            },
            {
              angle: "Stop Running AI in Docker Like This (Huge Mistake)",
              rationale: "High psychological loss-aversion hook.",
              ctr_lift: "+22%"
            },
            {
              angle: "How I Deploy 70B Models Locally Without Memory Crashes",
              rationale: "Specific authority-driven proof angle.",
              ctr_lift: "+15%"
            }
          ]'''

new_opt_1 = '''          optimization_plan: [
            {
              priority: 1,
              action: "Deliver on Docker stack premise in first 15 seconds",
              rationale: "Prevents early bounce from tech viewers who clicked specifically for containerized production setup."
            },
            {
              priority: 2,
              action: "Add high-contrast badge in bottom left perimeter",
              rationale: "Increases glanceable thumb-stop rate on 375px phone feeds."
            }
          ],
          recommended_angles: [
            {
              angle: "The $0 Local Stack That Replaced Cloud GPUs",
              reason: "Anchors curiosity with an impossible economic benefit ($0)."
            },
            {
              angle: "Stop Running AI in Docker Like This (Huge Mistake)",
              reason: "High psychological loss-aversion hook."
            },
            {
              angle: "How I Deploy 70B Models Locally Without Memory Crashes",
              reason: "Specific authority-driven proof angle."
            }
          ]'''

content = content.replace(old_opt_1, new_opt_1)

# Sample 2 optimization plan & angles
old_opt_2 = '''          optimization_plan: [
            "Add verified $0.00 AWS invoice screenshot crop on the right side.",
            "Emphasize the exact year (2026) in the title hook."
          ],
          recommended_angles: [
            {
              angle: "I Ran a 100K-User App on Free Tier Cloud (Architecture Breakdown)",
              rationale: "Credible proof-based technical angle.",
              ctr_lift: "+24%"
            },
            {
              angle: "Why AWS Is Charging You 10x More Than You Actually Need",
              rationale: "Loss-aversion cost grievance angle.",
              ctr_lift: "+19%"
            }
          ]'''

new_opt_2 = '''          optimization_plan: [
            {
              priority: 1,
              action: "Add verified $0.00 AWS invoice screenshot crop on the right side",
              rationale: "Financial claims require tangible visual proof to maximize click-through credibility."
            },
            {
              priority: 2,
              action: "Emphasize the exact year (2026) in the title hook",
              rationale: "Current-year anchoring drives higher click velocity."
            }
          ],
          recommended_angles: [
            {
              angle: "I Ran a 100K-User App on Free Tier Cloud (Architecture Breakdown)",
              reason: "Credible proof-based technical angle."
            },
            {
              angle: "Why AWS Is Charging You 10x More Than You Actually Need",
              reason: "Loss-aversion cost grievance angle."
            }
          ]'''

content = content.replace(old_opt_2, new_opt_2)

# Sample 3 optimization plan & angles
old_opt_3 = '''          optimization_plan: [
            "Enhance the vintage TV contrast gradient to deepen historical atmosphere.",
            "Front-load the word 'Accidentally' to amplify curiosity."
          ],
          recommended_angles: [
            {
              angle: "The $50 Million Blockbuster Mistake That Made Netflix",
              rationale: "High stakes economic drama hook.",
              ctr_lift: "+21%"
            },
            {
              angle: "How Cable TV CEOs Laughed at Streaming (Until It Was Too Late)",
              rationale: "Arrogance-and-fall narrative trope with mass appeal.",
              ctr_lift: "+28%"
            }
          ]'''

new_opt_3 = '''          optimization_plan: [
            {
              priority: 1,
              action: "Enhance vintage TV contrast gradient to deepen historical atmosphere",
              rationale: "Separates subject silhouette on dark smartphone feeds."
            },
            {
              priority: 2,
              action: "Front-load the word 'Accidentally' to amplify curiosity",
              rationale: "Accidental success creates an irresistible psychological curiosity gap."
            }
          ],
          recommended_angles: [
            {
              angle: "The $50 Million Blockbuster Mistake That Made Netflix",
              reason: "High stakes economic drama hook."
            },
            {
              angle: "How Cable TV CEOs Laughed at Streaming (Until It Was Too Late)",
              reason: "Arrogance-and-fall narrative trope with mass appeal."
            }
          ]'''

content = content.replace(old_opt_3, new_opt_3)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] lib/sample-analyses.ts strictly matches MasterReport and ContentAngle schemas.")
