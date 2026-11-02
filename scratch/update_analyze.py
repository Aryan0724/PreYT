import os

file_path = os.path.join("app", "dashboard", "analyze", "page.tsx")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

old_import = 'import { PackageInput } from "@/components/dashboard/package-input"'
new_import = 'import { getSamplePackage, SAMPLE_PACKAGES } from "@/lib/sample-analyses"\nimport { PackageInput } from "@/components/dashboard/package-input"'

if old_import in content:
    content = content.replace(old_import, new_import, 1)

old_state = '  const [errorMessage, setErrorMessage] = useState<string | null>(null)'
new_state = '''  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // 1-Click Sample Demo Auto-Loader (Instant Try-Before-Commit Flow)
  useEffect(() => {
    const sampleKey = searchParams.get("sample") || searchParams.get("demo")
    if (sampleKey && status === "IDLE") {
      const sample = getSamplePackage(sampleKey)
      setAnalysisResult(sample.result)
      setThumbnailPreviewUrl(sample.thumbnailSvgUrl)
      setAnalyzedTitle(sample.title)
      setStatus("SUCCESS")
    }
  }, [searchParams, status])'''

if old_state in content:
    content = content.replace(old_state, new_state, 1)

# Add section IDs for anchor smooth scrolling
if '<PrimaryBottleneck' in content and 'id="primary-bottleneck-section"' not in content:
    content = content.replace(
        '<PrimaryBottleneck',
        '<div id="primary-bottleneck-section">\n                <PrimaryBottleneck'
    )
    content = content.replace(
        'masterReport={analysisResult.data.master_report}\n              />',
        'masterReport={analysisResult.data.master_report}\n                />\n              </div>'
    )

if '<TopicIntelligenceView' in content and 'id="topic-intelligence-section"' not in content:
    content = content.replace(
        '<TopicIntelligenceView',
        '<div id="topic-intelligence-section">\n                <TopicIntelligenceView'
    )
    content = content.replace(
        'topicData={analysisResult.data.topic_intelligence}\n                />',
        'topicData={analysisResult.data.topic_intelligence}\n                />\n              </div>'
    )

if '<ExpandableEvidence' in content and 'id="expandable-evidence-section"' not in content:
    content = content.replace(
        '<ExpandableEvidence',
        '<div id="expandable-evidence-section">\n                <ExpandableEvidence'
    )
    content = content.replace(
        'engineVersion={analysisResult.data.engine_version}\n              />',
        'engineVersion={analysisResult.data.engine_version}\n                />\n              </div>'
    )

# Also handle onLoadSample callback for PackageInput
old_input = '<PackageInput\n              onAnalyze={handleAnalyze}'
new_input = '''<PackageInput
              onAnalyze={handleAnalyze}
              onLoadSample={(sampleKey) => {
                const sample = getSamplePackage(sampleKey)
                setAnalysisResult(sample.result)
                setThumbnailPreviewUrl(sample.thumbnailSvgUrl)
                setAnalyzedTitle(sample.title)
                setStatus("SUCCESS")
              }}'''

if old_input in content:
    content = content.replace(old_input, new_input, 1)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] app/dashboard/analyze/page.tsx updated with sample loader and section anchors.")
