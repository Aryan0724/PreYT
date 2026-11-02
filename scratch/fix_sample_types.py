import os

file_path = os.path.join("lib", "sample-analyses.ts")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Sample 1: Tech
old_imp_1 = '''        improvements: [
          "Front-load the word 'Local AI' to the very first 3 words of the title",
          "Increase text drop-shadow to separate white lettering from slate background"
        ],'''

new_imp_1 = '''        improvements: [
          {
            title: "Front-load Key Hook",
            current: "Why 90% of Local AI Deployments Fail...",
            recommended: "Local AI in Prod: Why 90% Fail",
            why: "Smartphones truncate titles after 38 characters. Moving the primary keyword to the front stops scrolling tech leads.",
            priority: "High"
          },
          {
            title: "Text Drop-Shadow Depth",
            current: "Flat white typography",
            recommended: "3px radial black gaussian drop-shadow",
            why: "Separates foreground text from dark slate thumbnail background.",
            priority: "Medium"
          }
        ],'''

content = content.replace(old_imp_1, new_imp_1)

# Sample 2: Finance
old_imp_2 = '''        improvements: [
          "Include a verified AWS bill screenshot snippet on the right perimeter"
        ],'''

new_imp_2 = '''        improvements: [
          {
            title: "Proof Element Anchor",
            current: "Text-only promise ($0 Cloud Stack)",
            recommended: "Verified $0.00 AWS invoice screenshot crop",
            why: "Financial claims require tangible visual proof to maximize click-through credibility.",
            priority: "High"
          }
        ],'''

content = content.replace(old_imp_2, new_imp_2)

# Sample 3: Doc
old_imp_3 = '''        improvements: [
          "Add a faint timeline date badge ('2011') to create historical intrigue"
        ],'''

new_imp_3 = '''        improvements: [
          {
            title: "Historical Timeline Anchor",
            current: "Generic Netflix logo overlay",
            recommended: "Faint timestamp badge ('2011 vs Today')",
            why: "Creates an immediate curiosity gap regarding the exact historical turning point.",
            priority: "High"
          }
        ],'''

content = content.replace(old_imp_3, new_imp_3)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] lib/sample-analyses.ts improvements typed correctly as VisualImprovement[]")
