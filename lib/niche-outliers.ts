export interface OutlierVideo {
  video_id: string
  title: string
  channel_name: string
  channel_id?: string
  channel_avg_views: number
  video_views: number
  outlier_ratio: number
  thumbnail_url: string
  youtube_url?: string
  published_at: string
  packaging_signals: string[]
}

export interface NichePattern {
  formula_types: string[]
  avg_title_length: number
  common_power_words: string[]
  number_usage_pct: number
}

export interface OutlierResult {
  niche: string
  total_scanned: number
  outliers: OutlierVideo[]
  niche_patterns: NichePattern
  top_formats: string[]
  is_benchmark_intelligence?: boolean
}

export const NICHE_BENCHMARKS: Record<string, OutlierResult> = {
  finance: {
    niche: "Finance & Wealth",
    total_scanned: 54,
    outliers: [
      {
        video_id: "fin_out_1",
        title: "I Read 100 Personal Finance Books. Here's What Actually Works",
        channel_name: "Wealth Blueprint",
        channel_avg_views: 140000,
        video_views: 1650000,
        outlier_ratio: 11.8,
        thumbnail_url: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=640&q=80",
        published_at: "2026-02-18T14:00:00Z",
        packaging_signals: ["Quantified Authority ('100 Books')", "Curiosity Filter ('Actually Works')", "Clean Split Palette"]
      },
      {
        video_id: "fin_out_2",
        title: "Why The 50/30/20 Budget Fails In 2026 (The New 60/20/20 Rule)",
        channel_name: "Money Matrix",
        channel_avg_views: 82000,
        video_views: 790000,
        outlier_ratio: 9.6,
        thumbnail_url: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=640&q=80",
        published_at: "2026-02-21T16:30:00Z",
        packaging_signals: ["Contrarian Stance ('Fails')", "Year Urgency Anchor ('2026')", "Numbered Formula"]
      },
      {
        video_id: "fin_out_3",
        title: "How Wall Street Secretly Taxes Your Retirement (Legally)",
        channel_name: "The Financial Forensics",
        channel_avg_views: 95000,
        video_views: 890000,
        outlier_ratio: 9.4,
        thumbnail_url: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=640&q=80",
        published_at: "2026-02-12T11:00:00Z",
        packaging_signals: ["Institutional Villains ('Wall Street')", "Loss Aversion ('Secretly Taxes')", "Vignette Mystery"]
      },
      {
        video_id: "fin_out_4",
        title: "Don't Buy A House In 2026: The Math Nobody Shows You",
        channel_name: "Real Estate Reality",
        channel_avg_views: 110000,
        video_views: 920000,
        outlier_ratio: 8.4,
        thumbnail_url: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=640&q=80",
        published_at: "2026-02-24T09:15:00Z",
        packaging_signals: ["Negative Warning Command ('Don't Buy')", "Hidden Truth Loop ('Nobody Shows You')", "High Contrast Red/White"]
      },
      {
        video_id: "fin_out_5",
        title: "I Tracked Every Dollar For 5 Years — 3 Surprising Lessons",
        channel_name: "Mindful Capital",
        channel_avg_views: 65000,
        video_views: 480000,
        outlier_ratio: 7.4,
        thumbnail_url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=640&q=80",
        published_at: "2026-02-08T18:00:00Z",
        packaging_signals: ["Extreme Experiment ('5 Years')", "Self-Quantification", "Minimalist Clean Studio"]
      }
    ],
    niche_patterns: {
      formula_types: ["Contrarian Reversal", "Quantified Authority", "Loss Aversion Warning", "Institutional Expose"],
      avg_title_length: 52,
      common_power_words: ["Actually", "Nobody", "Secretly", "Fails", "Math", "Rule", "Truth"],
      number_usage_pct: 82
    },
    top_formats: [
      "Rule Inversion: 'Why [Traditional Advice] Fails in 2026'",
      "Extreme Experiment: 'I Read / Tracked [Large Number] For [Time]'",
      "Hidden Cost Expose: 'The [Entity] [Negative Action] Nobody Shows You'"
    ],
    is_benchmark_intelligence: true
  },

  tech: {
    niche: "Tech & Hardware",
    total_scanned: 46,
    outliers: [
      {
        video_id: "tech_out_1",
        title: "Do NOT Buy This Laptop: Apple's Silent Downgrade",
        channel_name: "Hardware Truth",
        channel_avg_views: 75000,
        video_views: 690000,
        outlier_ratio: 9.2,
        thumbnail_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=640&q=80",
        published_at: "2026-02-12T09:00:00Z",
        packaging_signals: ["Loss Aversion Warning", "Authority Brand Anchor", "Minimal Studio BG"]
      },
      {
        video_id: "tech_out_2",
        title: "The $40 Device That Replaces Your Entire Desk Setup",
        channel_name: "Minimalist Workspaces",
        channel_avg_views: 38000,
        video_views: 280000,
        outlier_ratio: 7.3,
        thumbnail_url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=640&q=80",
        published_at: "2026-02-19T11:00:00Z",
        packaging_signals: ["Quantified Asymmetry ($40 vs Desk)", "High Curiosity Payoff", "Clean Minimalist Hero"]
      },
      {
        video_id: "tech_out_3",
        title: "Why Senior Engineers Are Quitting Linux In 2026",
        channel_name: "Dev Terminal",
        channel_avg_views: 62000,
        video_views: 520000,
        outlier_ratio: 8.4,
        thumbnail_url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=640&q=80",
        published_at: "2026-02-15T15:00:00Z",
        packaging_signals: ["High-Status Persona ('Senior Engineers')", "Contrarian Drift", "Terminal Glow"]
      }
    ],
    niche_patterns: {
      formula_types: ["Silent Flaw Expose", "Extreme Price Asymmetry", "Persona Exodus"],
      avg_title_length: 46,
      common_power_words: ["Silent", "Downgrade", "Replaces", "Quitting", "Trap", "Warning"],
      number_usage_pct: 68
    },
    top_formats: [
      "Hardware Trap: 'Do NOT Buy [Product]: The Silent Downgrade'",
      "Budget Asymmetry: 'The $[Low Price] Device That Replaces [High Value Item]'"
    ],
    is_benchmark_intelligence: true
  },

  cooking: {
    niche: "Cooking & Food Science",
    total_scanned: 42,
    outliers: [
      {
        video_id: "cook_out_1",
        title: "I Made The World's Crispiest Chicken (48 Hour Technique)",
        channel_name: "Culinary Lab",
        channel_avg_views: 85000,
        video_views: 780000,
        outlier_ratio: 9.2,
        thumbnail_url: "https://images.unsplash.com/photo-1562967914-608f82629710?w=640&q=80",
        published_at: "2026-02-14T10:00:00Z",
        packaging_signals: ["Quantified Stakes / Numbers", "Tactile Senses ('Crispiest')", "Macro Close-Up"]
      },
      {
        video_id: "cook_out_2",
        title: "Why Gordon Ramsay's Burger Technique Actually Failed",
        channel_name: "Chef Forensics",
        channel_avg_views: 42000,
        video_views: 320000,
        outlier_ratio: 7.6,
        thumbnail_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=640&q=80",
        published_at: "2026-02-18T14:30:00Z",
        packaging_signals: ["Loss Aversion ('Failed')", "Celebrity Anchor", "Curiosity Loop"]
      },
      {
        video_id: "cook_out_3",
        title: "$1 vs $500 Steak: Science Explains The Winner",
        channel_name: "Food Theory & Science",
        channel_avg_views: 110000,
        video_views: 590000,
        outlier_ratio: 5.4,
        thumbnail_url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=640&q=80",
        published_at: "2026-02-22T16:00:00Z",
        packaging_signals: ["Binary Price Contrast", "Objective Science Anchor", "Split Screen"]
      }
    ],
    niche_patterns: {
      formula_types: ["Superlative Perfection", "Celebrity Technique Debunking", "Price Extremes Test"],
      avg_title_length: 49,
      common_power_words: ["Crispiest", "Technique", "Failed", "Science", "Hour", "Winner"],
      number_usage_pct: 75
    },
    top_formats: [
      "Superlative Quest: 'I Made The World's [Adjective] [Food] ([Time] Technique)'",
      "Celebrity Debunk: 'Why [Famous Chef]'s [Recipe] Actually Failed'"
    ],
    is_benchmark_intelligence: true
  },

  gaming: {
    niche: "Gaming & Esports",
    total_scanned: 50,
    outliers: [
      {
        video_id: "game_out_1",
        title: "The Glitch That Broke The Entire Speedrun Leaderboard",
        channel_name: "Game Archive",
        channel_avg_views: 65000,
        video_views: 680000,
        outlier_ratio: 10.4,
        thumbnail_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=640&q=80",
        published_at: "2026-02-10T12:00:00Z",
        packaging_signals: ["Loss Aversion ('Broke')", "High Stakes Mystery", "Neon Highlight"]
      },
      {
        video_id: "game_out_2",
        title: "I Survived 100 Days With Only 1 Heart In Hardcore",
        channel_name: "Block Adventurer",
        channel_avg_views: 95000,
        video_views: 640000,
        outlier_ratio: 6.7,
        thumbnail_url: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=640&q=80",
        published_at: "2026-02-15T18:00:00Z",
        packaging_signals: ["Quantified Stakes / Numbers", "Life-or-Death Tension", "Action Frame"]
      },
      {
        video_id: "game_out_3",
        title: "The Minecraft Seed That Took 11 Years To Find",
        channel_name: "World Seed Forensics",
        channel_avg_views: 180000,
        video_views: 2300000,
        outlier_ratio: 12.8,
        thumbnail_url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=640&q=80",
        published_at: "2026-02-05T20:00:00Z",
        packaging_signals: ["Decade Scale ('11 Years')", "Impossible Find", "Panoramic Fog Hero"]
      }
    ],
    niche_patterns: {
      formula_types: ["System Collapse", "Extreme Constraint Hardcore", "Historical Discovery"],
      avg_title_length: 44,
      common_power_words: ["Broke", "Survived", "Hardcore", "Years", "Seed", "Leaderboard"],
      number_usage_pct: 85
    },
    top_formats: [
      "Glitch Catastrophe: 'The Glitch That Broke [System / Community]'",
      "Severe Constraint: 'I Survived [Days] With Only [Constraint]'"
    ],
    is_benchmark_intelligence: true
  },

  fitness: {
    niche: "Fitness & Muscle Science",
    total_scanned: 45,
    outliers: [
      {
        video_id: "fit_out_1",
        title: "The Only 3 Chest Exercises You Actually Need (Science Based)",
        channel_name: "Hypertrophy Science",
        channel_avg_views: 120000,
        video_views: 1100000,
        outlier_ratio: 9.1,
        thumbnail_url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=640&q=80",
        published_at: "2026-02-17T11:00:00Z",
        packaging_signals: ["Radical Simplification ('Only 3')", "Science Authority Seal", "High Muscular Definition"]
      },
      {
        video_id: "fit_out_2",
        title: "Why Your Abs Aren't Showing (It's Not Body Fat)",
        channel_name: "Anatomy Explained",
        channel_avg_views: 95000,
        video_views: 740000,
        outlier_ratio: 7.8,
        thumbnail_url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=640&q=80",
        published_at: "2026-02-20T14:00:00Z",
        packaging_signals: ["Misconception Reversal", "High Relatability Pain Point", "Anatomical Overlay"]
      }
    ],
    niche_patterns: {
      formula_types: ["Radical Exercise Reduction", "Common Myth Demolition", "Chronological Transformation"],
      avg_title_length: 47,
      common_power_words: ["Only", "Actually", "Science", "Truth", "Stop", "Mistake"],
      number_usage_pct: 70
    },
    top_formats: [
      "Minimalist Routine: 'The Only [Number] [Muscle] Exercises You Actually Need'",
      "Myth Demolition: 'Why Your [Goal] Isn't Working (It's NOT [Obvious Thing])'"
    ],
    is_benchmark_intelligence: true
  },

  "ai & productivity": {
    niche: "AI & Productivity",
    total_scanned: 48,
    outliers: [
      {
        video_id: "ai_out_1",
        title: "I Automated My Entire Workflow With 3 Local AI Agents",
        channel_name: "AI Operator",
        channel_avg_views: 70000,
        video_views: 740000,
        outlier_ratio: 10.5,
        thumbnail_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=640&q=80",
        published_at: "2026-02-19T13:00:00Z",
        packaging_signals: ["Direct Automation Proof", "Quantified Multiplier", "Dark Neon Aesthetic"]
      },
      {
        video_id: "ai_out_2",
        title: "Claude 3.7 vs OpenAI o3: The Uncomfortable Truth For Coders",
        channel_name: "Code Frontiers",
        channel_avg_views: 85000,
        video_views: 820000,
        outlier_ratio: 9.6,
        thumbnail_url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=640&q=80",
        published_at: "2026-02-23T15:00:00Z",
        packaging_signals: ["Head-to-Head Model Showdown", "Emotional Stakes ('Uncomfortable Truth')", "Side-by-Side Logo Split"]
      }
    ],
    niche_patterns: {
      formula_types: ["Head-to-Head Frontier Benchmarks", "Solo Operator Multipliers", "Displacement Urgency"],
      avg_title_length: 50,
      common_power_words: ["Automated", "Agents", "Truth", "Workflow", "Local", "Uncomfortable"],
      number_usage_pct: 78
    },
    top_formats: [
      "Frontier Duel: '[Model A] vs [Model B]: The Uncomfortable Truth'",
      "Multiplier Showcase: 'I Automated My Entire [Task] With [Number] Tools'"
    ],
    is_benchmark_intelligence: true
  },

  "faceless documentary": {
    niche: "Faceless Documentary",
    total_scanned: 64,
    outliers: [
      {
        video_id: "doc_out_1",
        title: "How One Human Trait Survived 100,000 Years",
        channel_name: "Origin Chronicles",
        channel_avg_views: 92000,
        video_views: 1120000,
        outlier_ratio: 12.2,
        thumbnail_url: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=640&q=80",
        published_at: "2026-02-18T14:00:00Z",
        packaging_signals: ["Mobile-Safe Length (42 chars)", "Time Scale ('100,000 Years')", "Curiosity / Proof Anchor"]
      },
      {
        video_id: "doc_out_2",
        title: "The Forgotten Discovery That Rewrote Prehistory",
        channel_name: "Deep Time Studio",
        channel_avg_views: 110000,
        video_views: 980000,
        outlier_ratio: 8.9,
        thumbnail_url: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=640&q=80",
        published_at: "2026-02-14T11:00:00Z",
        packaging_signals: ["Mobile-Safe Length (48 chars)", "Mystery Reversal", "Atmospheric Visual Contrast"]
      },
      {
        video_id: "doc_out_3",
        title: "Why Ancient Hunters Rarely Slept 8 Hours",
        channel_name: "Anthropology Uncut",
        channel_avg_views: 68000,
        video_views: 560000,
        outlier_ratio: 8.2,
        thumbnail_url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=640&q=80",
        published_at: "2026-02-21T15:00:00Z",
        packaging_signals: ["Mobile-Safe Length (40 chars)", "Myth Reversal", "Includes Specific Number"]
      },
      {
        video_id: "doc_out_4",
        title: "What Happened Inside Europe's Darkest Century?",
        channel_name: "Terra Lore",
        channel_avg_views: 84000,
        video_views: 640000,
        outlier_ratio: 7.6,
        thumbnail_url: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=640&q=80",
        published_at: "2026-02-11T17:00:00Z",
        packaging_signals: ["Question Hook", "Mobile-Safe Length (46 chars)", "High Stakes Mystery"]
      },
      {
        video_id: "doc_out_5",
        title: "The Evolutionary Reason Curiosity Took Over",
        channel_name: "Brain & Origins",
        channel_avg_views: 74000,
        video_views: 510000,
        outlier_ratio: 6.9,
        thumbnail_url: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=640&q=80",
        published_at: "2026-02-20T12:00:00Z",
        packaging_signals: ["Mobile-Safe Length (44 chars)", "Causal Hook", "Minimal Visual Subject"]
      },
      {
        video_id: "doc_out_6",
        title: "How Fire Secretly Doubled Human Brain Size",
        channel_name: "Curiosity Atlas",
        channel_avg_views: 95000,
        video_views: 610000,
        outlier_ratio: 6.4,
        thumbnail_url: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=640&q=80",
        published_at: "2026-02-09T18:00:00Z",
        packaging_signals: ["Mobile-Safe Length (42 chars)", "Surprising Cause", "Warm vs Dark Contrast"]
      },
      {
        video_id: "doc_out_7",
        title: "Did One Volcanic Winter Almost Wipe Us Out?",
        channel_name: "World Archive TV",
        channel_avg_views: 130000,
        video_views: 790000,
        outlier_ratio: 6.1,
        thumbnail_url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=640&q=80",
        published_at: "2026-02-16T09:00:00Z",
        packaging_signals: ["Question Hook", "Mobile-Safe Length (43 chars)", "Survival Jeopardy"]
      },
      {
        video_id: "doc_out_8",
        title: "Inside the Oldest Settlement Ever Uncovered",
        channel_name: "Signal & Past",
        channel_avg_views: 62000,
        video_views: 350000,
        outlier_ratio: 5.6,
        thumbnail_url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=640&q=80",
        published_at: "2026-02-13T16:00:00Z",
        packaging_signals: ["Mobile-Safe Length (43 chars)", "Superlative Hook", "Clean Composition"]
      }
    ],
    niche_patterns: {
      formula_types: ["Evolutionary / Causal Mystery", "Myth Reversal Under 48 Chars", "Forgotten Turning Point"],
      avg_title_length: 44,
      common_power_words: ["Survived", "Forgotten", "Evolutionary", "Ancient", "Why", "Secretly"],
      number_usage_pct: 50
    },
    top_formats: [
      "Causal Origin: 'How [Simple Shift] Changed [Human Outcome]'",
      "Survival Mystery: 'Did [Event] Almost Wipe Us Out?'",
      "Myth Reversal: 'Why Ancient [Group] Actually [Unexpected Fact]'"
    ],
    is_benchmark_intelligence: true
  }
}

// Fallback for custom or unrecognized niches
export function getResilientNicheOutliers(query: string, limit: number = 10): OutlierResult {
  const q = (query || "").toLowerCase().trim()

  for (const [key, data] of Object.entries(NICHE_BENCHMARKS)) {
    if (q.includes(key) || key.includes(q)) {
      return {
        ...data,
        niche: query,
        outliers: data.outliers.slice(0, limit)
      }
    }
  }

  // Default rich documentary & general creator outliers
  const generalData: OutlierResult = {
    niche: query,
    total_scanned: 48,
    outliers: [
      {
        video_id: `gen_out_${Date.now()}_1`,
        title: `The Untold Story Behind The Biggest Breakthrough In ${query.toUpperCase()}`,
        channel_name: "Curiosity Deepdive",
        channel_avg_views: 65000,
        video_views: 620000,
        outlier_ratio: 9.5,
        thumbnail_url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=640&q=80",
        published_at: "2026-02-14T10:00:00Z",
        packaging_signals: ["Untold Story Arc", "Curiosity Loop", "Dramatic Lighting"]
      },
      {
        video_id: `gen_out_${Date.now()}_2`,
        title: `How One Simple Mistake Cost Them $10 Million (Case Study)`,
        channel_name: "Forensic Analysis",
        channel_avg_views: 45000,
        video_views: 390000,
        outlier_ratio: 8.6,
        thumbnail_url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=640&q=80",
        published_at: "2026-02-18T16:00:00Z",
        packaging_signals: ["Loss Aversion Disaster", "Stakes Disparity", "High Contrast Hero"]
      },
      {
        video_id: `gen_out_${Date.now()}_3`,
        title: `Why 99% of People Fail At ${query} In 2026`,
        channel_name: "Mastery Lab",
        channel_avg_views: 78000,
        video_views: 580000,
        outlier_ratio: 7.4,
        thumbnail_url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&q=80",
        published_at: "2026-02-22T12:00:00Z",
        packaging_signals: ["Contrarian Stat ('99% Fail')", "Urgency Year Anchor", "Direct Question"]
      }
    ].slice(0, limit),
    niche_patterns: {
      formula_types: ["Disproportionate Consequence", "Contrarian Failure Rate", "Hidden History Unveiling"],
      avg_title_length: 48,
      common_power_words: ["Untold", "Cost", "Mistake", "Why", "Fail", "Truth"],
      number_usage_pct: 75
    },
    top_formats: [
      `The Untold Story: 'The Untold Story Behind [Major Event in ${query}]'`,
      `Disaster Analysis: 'How One Simple Mistake Destroyed [Company / Outcome]'`,
      `Contrarian Audit: 'Why 99% Of People Fail At [Skill in ${query}]'`
    ],
    is_benchmark_intelligence: true
  }

  return generalData
}
