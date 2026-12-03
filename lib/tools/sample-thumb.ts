export const SAMPLE_THUMBNAIL_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#111827"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bg)"/>
      <circle cx="930" cy="360" r="210" fill="#ef4444" fill-opacity="0.18"/>
      <rect x="84" y="150" width="540" height="420" rx="24" fill="#1f2937" stroke="#374151" stroke-width="4"/>
      <text x="128" y="290" fill="#f9fafb" font-family="system-ui, -apple-system, sans-serif" font-size="68" font-weight="800">BEFORE YOU</text>
      <text x="128" y="380" fill="#ef4444" font-family="system-ui, -apple-system, sans-serif" font-size="76" font-weight="900">UPLOAD</text>
      <text x="128" y="455" fill="#9ca3af" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="600">Sample Thumbnail Preview</text>
    </svg>`
  );
