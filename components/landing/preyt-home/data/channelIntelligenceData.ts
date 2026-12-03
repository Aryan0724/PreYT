export interface ChannelArchetypeProfile {
  id: string;
  name: string;
  channelName: string;
  handle: string;
  subs: string;
  avatarInitials: string;
  healthScore: number;
  healthTier: string;
  aiSummary: string;
  kpis: {
    browseCtr: string;
    ctrDelta: string;
    rimContrast: string;
    contrastNote: string;
    mobileSafeRate: string;
    mobileNote: string;
    hookRetention: string;
    hookNote: string;
    outlierRate: string;
    outlierNote: string;
    uploadsAudited: string;
  };
  velocitySeries: Array<{ label: string; channel: number; niche: number }>;
  trafficSplit: {
    browse: number;
    suggested: number;
    search: number;
  };
  monthlyReachValue: string;
  monthlyReachDelta: string;
  sparklinePoints: number[];
  peers: Array<{ name: string; handle: string; subs: string; angle: string }>;
  workingPatterns: Array<{ title: string; metric: string; detail: string; tag: string }>;
  leaksToFix: Array<{
    title: string;
    metric: string;
    detail: string;
    tag: string;
    targetFeature: "audit" | "mobile" | "retention";
  }>;
  recentUploads: Array<{
    sampleIndex: number;
    title: string;
    ctr: string;
    contrast: string;
    status: "Pass" | "Fix";
  }>;
}

export const channelArchetypes: ChannelArchetypeProfile[] = [
  {
    id: "tech",
    name: "Tech & Hardware",
    channelName: "Sample Channel",
    handle: "@samplechannel",
    subs: "Sample data",
    avatarInitials: "SC",
    healthScore: 89,
    healthTier: "Tier A+",
    aiSummary:
      "Uploads with >5.5:1 rim contrast and titles ≤48 chars earned +34% higher 48-hour browse velocity.",
    kpis: {
      browseCtr: "7.8%",
      ctrDelta: "+1.4% vs avg",
      rimContrast: "5.9 : 1",
      contrastNote: "Target >5.5:1",
      mobileSafeRate: "84%",
      mobileNote: "≤50ch titles",
      hookRetention: "71%",
      hookNote: "30s hold",
      outlierRate: "2.8×",
      outlierNote: "Top 14.5×",
      uploadsAudited: "24+",
    },
    velocitySeries: [
      { label: "Jan", channel: 64, niche: 38 },
      { label: "Feb", channel: 76, niche: 42 },
      { label: "Mar", channel: 70, niche: 40 },
      { label: "Apr", channel: 88, niche: 46 },
      { label: "May", channel: 62, niche: 35 },
      { label: "Jun", channel: 78, niche: 41 },
      { label: "Jul", channel: 84, niche: 44 },
      { label: "Aug", channel: 74, niche: 39 },
    ],
    trafficSplit: { browse: 48, suggested: 31, search: 21 },
    monthlyReachValue: "1.42M",
    monthlyReachDelta: "+18% last 28d",
    sparklinePoints: [28, 44, 38, 62, 54, 78, 72, 92],
    peers: [
      {
        name: "Marques Brownlee",
        handle: "@MKBHD",
        subs: "19.4M",
        angle: "Isolated matte hardware + clean rim light",
      },
      {
        name: "Dave2D",
        handle: "@Dave2D",
        subs: "3.8M",
        angle: "Single hero product + cyan/amber accent",
      },
      {
        name: "Cleo Abram",
        handle: "@CleoAbram",
        subs: "2.5M",
        angle: "Optimistic science curiosity gap",
      },
    ],
    workingPatterns: [
      {
        title: "High-Contrast Subject Pop (>5.5:1)",
        metric: "+34% Velocity",
        detail: "Bright rim lighting against clean backgrounds consistently beats cluttered scenes.",
        tag: "Visual Signature",
      },
      {
        title: "Specific Numbers & Constraints in Title",
        metric: "+2.1% CTR",
        detail: "Tangible counts ('4 Free AI Tools', '$14K/Mo') anchor viewer expectations fast.",
        tag: "Title Framing",
      },
      {
        title: "Instant 10-Second Hook Payoff",
        metric: "71% Retention",
        detail: "Opening lines validate the thumbnail visual right away before any intro fluff.",
        tag: "Retention Defense",
      },
    ],
    leaksToFix: [
      {
        title: "Mobile Title Truncation (>50 Chars)",
        metric: "-28% Velocity",
        detail: "Long titles cut off behind '...' on phones, hiding the main outcome.",
        tag: "Phone Feed",
        targetFeature: "mobile",
      },
      {
        title: "Bottom-Right 14:20 Badge Overlap",
        metric: "18% Waste",
        detail: "Corner badges get covered by YouTube's native timestamp overlay.",
        tag: "Safe Zone",
        targetFeature: "audit",
      },
      {
        title: "Delayed Premise Payoff (>20s)",
        metric: "-24% Watch",
        detail: "Slow channel preambles trigger early 30-second viewer drop-off.",
        tag: "Retention 30s",
        targetFeature: "retention",
      },
    ],
    recentUploads: [
      {
        sampleIndex: 0,
        title: "I Replaced My Paid Apps With 4 Free AI Tools",
        ctr: "9.8%",
        contrast: "6.4 : 1",
        status: "Pass",
      },
      {
        sampleIndex: 1,
        title: "How One Simple Idea Reached $14,000/Month",
        ctr: "8.6%",
        contrast: "5.8 : 1",
        status: "Pass",
      },
      {
        sampleIndex: 2,
        title: "My Honest 6-Month Desk Setup Review And The Biggest Mistakes...",
        ctr: "3.1%",
        contrast: "2.9 : 1",
        status: "Fix",
      },
    ],
  },
  {
    id: "saas",
    name: "Creator Business",
    channelName: "Indie Growth Lab",
    handle: "@IndieGrowthLab",
    subs: "94K subs",
    avatarInitials: "IG",
    healthScore: 92,
    healthTier: "Tier S",
    aiSummary:
      "Revenue proof thumbnails with ≤3 words and clear Stripe/MRR curves convert 2.4× better on Suggested feeds.",
    kpis: {
      browseCtr: "8.9%",
      ctrDelta: "+2.2% vs avg",
      rimContrast: "6.2 : 1",
      contrastNote: "Target >5.5:1",
      mobileSafeRate: "91%",
      mobileNote: "≤50ch titles",
      hookRetention: "76%",
      hookNote: "30s hold",
      outlierRate: "3.4×",
      outlierNote: "Top 16.2×",
      uploadsAudited: "18+",
    },
    velocitySeries: [
      { label: "Jan", channel: 58, niche: 34 },
      { label: "Feb", channel: 72, niche: 39 },
      { label: "Mar", channel: 82, niche: 42 },
      { label: "Apr", channel: 91, niche: 45 },
      { label: "May", channel: 79, niche: 40 },
      { label: "Jun", channel: 86, niche: 44 },
      { label: "Jul", channel: 94, niche: 47 },
      { label: "Aug", channel: 89, niche: 43 },
    ],
    trafficSplit: { browse: 54, suggested: 29, search: 17 },
    monthlyReachValue: "980K",
    monthlyReachDelta: "+26% last 28d",
    sparklinePoints: [22, 35, 48, 52, 68, 74, 86, 95],
    peers: [
      {
        name: "Ali Abdaal",
        handle: "@AliAbdaal",
        subs: "5.6M",
        angle: "Clean studio light + 3-word curiosity hook",
      },
      {
        name: "Fireship",
        handle: "@Fireship",
        subs: "3.4M",
        angle: "Ultra-fast payoff + single bold code/icon visual",
      },
      {
        name: "Starter Story",
        handle: "@StarterStory",
        subs: "620K",
        angle: "Exact monthly revenue + founder portrait",
      },
    ],
    workingPatterns: [
      {
        title: "Real Revenue Chart Visuals ($0 → $14K)",
        metric: "+41% Browse",
        detail: "Simple upward curve graphics outperform stock money imagery in B2B/indie niches.",
        tag: "Visual Proof",
      },
      {
        title: "Complementary Title + Thumb Pair",
        metric: "+1.9% CTR",
        detail: "Thumbnail shows the financial spike; title explains the constraint or mechanism.",
        tag: "Packaging Triad",
      },
      {
        title: "Zero-Fluff First 15 Seconds",
        metric: "76% Retention",
        detail: "Stating the exact metric and roadmap in sentence one locks in core viewers.",
        tag: "Retention Shield",
      },
    ],
    leaksToFix: [
      {
        title: "Small Chart Labels at 120px Scale",
        metric: "-14% Mobile",
        detail: "Secondary axis numbers become unreadable on smartphone home feeds.",
        tag: "Mobile Clarity",
        targetFeature: "mobile",
      },
      {
        title: "Repeated Title Words on Thumbnail",
        metric: "-11% Curiosity",
        detail: "Echoing the exact title word-for-word wastes half the packaging real estate.",
        tag: "Title Match",
        targetFeature: "audit",
      },
      {
        title: "Sponsor Read Before Payoff",
        metric: "-19% Retention",
        detail: "Placing integrations inside the opening 30s causes immediate bounce.",
        tag: "Retention 30s",
        targetFeature: "retention",
      },
    ],
    recentUploads: [
      {
        sampleIndex: 1,
        title: "How One Simple Idea Reached $14,000/Month",
        ctr: "8.6%",
        contrast: "5.8 : 1",
        status: "Pass",
      },
      {
        sampleIndex: 0,
        title: "I Replaced My Paid Apps With 4 Free AI Tools",
        ctr: "9.8%",
        contrast: "6.4 : 1",
        status: "Pass",
      },
      {
        sampleIndex: 2,
        title: "My Honest 6-Month Desk Setup Review And The Biggest Mistakes...",
        ctr: "3.1%",
        contrast: "2.9 : 1",
        status: "Fix",
      },
    ],
  },
  {
    id: "documentary",
    name: "Faceless Essay",
    channelName: "Signal & Story",
    handle: "@SignalAndStory",
    subs: "215K subs",
    avatarInitials: "SS",
    healthScore: 81,
    healthTier: "Tier A",
    aiSummary:
      "Cinematic silhouettes need higher edge rim contrast (>6.0:1) to keep from disappearing in YouTube Dark Mode.",
    kpis: {
      browseCtr: "7.1%",
      ctrDelta: "+0.8% vs avg",
      rimContrast: "5.1 : 1",
      contrastNote: "Needs ≥6.0:1",
      mobileSafeRate: "78%",
      mobileNote: "≤50ch titles",
      hookRetention: "68%",
      hookNote: "30s hold",
      outlierRate: "4.1×",
      outlierNote: "Top 48.5×",
      uploadsAudited: "15+",
    },
    velocitySeries: [
      { label: "Jan", channel: 52, niche: 36 },
      { label: "Feb", channel: 61, niche: 38 },
      { label: "Mar", channel: 79, niche: 43 },
      { label: "Apr", channel: 68, niche: 41 },
      { label: "May", channel: 85, niche: 45 },
      { label: "Jun", channel: 72, niche: 40 },
      { label: "Jul", channel: 88, niche: 46 },
      { label: "Aug", channel: 81, niche: 42 },
    ],
    trafficSplit: { browse: 61, suggested: 27, search: 12 },
    monthlyReachValue: "2.15M",
    monthlyReachDelta: "+14% last 28d",
    sparklinePoints: [30, 38, 56, 48, 70, 62, 79, 85],
    peers: [
      {
        name: "MagnatesMedia",
        handle: "@MagnatesMedia",
        subs: "1.8M",
        angle: "Noir lighting + dramatic single focal tension",
      },
      {
        name: "Veritasium",
        handle: "@Veritasium",
        subs: "16.8M",
        angle: "Counter-intuitive visual paradox",
      },
      {
        name: "James Jani",
        handle: "@JamesJani",
        subs: "1.9M",
        angle: "High-stakes story with clean dark border",
      },
    ],
    workingPatterns: [
      {
        title: "Single Dramatic Focal Question",
        metric: "+38% Browse",
        detail: "Minimalist 1-subject scenes create instant narrative intrigue.",
        tag: "Curiosity Gap",
      },
      {
        title: "Punchy Sub-45 Char Essay Titles",
        metric: "+1.7% CTR",
        detail: "Short existential hooks survive both mobile and Smart TV truncation.",
        tag: "Mobile Safe",
      },
      {
        title: "Cold-Open Cold Fact Hook",
        metric: "68% Retention",
        detail: "Starting mid-conflict prevents early browse-traffic abandonment.",
        tag: "Retention",
      },
    ],
    leaksToFix: [
      {
        title: "Low Dark-Mode Edge Separation",
        metric: "-22% Phone CTR",
        detail: "Dark corners blend straight into #0F0F0F mobile feeds without rim light.",
        tag: "Contrast",
        targetFeature: "audit",
      },
      {
        title: "Overly Vague Mystery Titles",
        metric: "-15% Clicks",
        detail: "Hiding both the topic and stakes confuses cold browse audiences.",
        tag: "Clarity",
        targetFeature: "mobile",
      },
      {
        title: "Slow Musical Intro (>18s)",
        metric: "-18% 30s Hold",
        detail: "Extended cinematic pans without voiceover lose mobile scrollers.",
        tag: "Retention 30s",
        targetFeature: "retention",
      },
    ],
    recentUploads: [
      {
        sampleIndex: 0,
        title: "I Replaced My Paid Apps With 4 Free AI Tools",
        ctr: "9.8%",
        contrast: "6.4 : 1",
        status: "Pass",
      },
      {
        sampleIndex: 2,
        title: "My Honest 6-Month Desk Setup Review And The Biggest Mistakes...",
        ctr: "3.1%",
        contrast: "2.9 : 1",
        status: "Fix",
      },
      {
        sampleIndex: 1,
        title: "How One Simple Idea Reached $14,000/Month",
        ctr: "8.6%",
        contrast: "5.8 : 1",
        status: "Pass",
      },
    ],
  },
];
