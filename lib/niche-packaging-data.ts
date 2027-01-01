export interface NicheBenchmark {
  slug: string
  name: string
  archetypeCode: string
  subtitle: string
  headline: string
  metaDescription: string
  targetKeywords: string[]
  packagingTips: {
    rule: string
    technicalExplanation: string
  }[]
  titleFormulas: {
    formula: string
    example: string
    curiosityTrigger: string
  }[]
  packagingMistakes: {
    mistake: string
    whyItHurts: string
    theFix: string
  }[]
  faqs: {
    question: string
    answer: string
  }[]
}

export const NICHE_PACKAGING_DATA: Record<string, NicheBenchmark> = {
  "faceless-documentary": {
    slug: "faceless-documentary",
    name: "Faceless Documentary & Video Essays",
    archetypeCode: "FACELESS_DOCUMENTARY",
    subtitle: "Tension, stakes, and a clear subject without a face",
    headline: "Packaging a Faceless Video Essay: Tension, Stakes & No Face",
    metaDescription: "A practical packaging guide for faceless documentaries and video essays: thumbnail checks, title patterns, common mistakes, and a free feed preview.",
    targetKeywords: [
      "faceless youtube channel packaging",
      "faceless documentary thumbnail ideas",
      "video essay title formulas",
      "youtube thumbnail without face",
      "documentary thumbnail contrast"
    ],
    packagingTips: [
      {
        rule: "No Face Needed",
        technicalExplanation: "A faceless thumbnail still needs one clear subject. Look for strong separation between the focal element and the background, and a silhouette that reads at phone size."
      },
      {
        rule: "Limit Competing Details",
        technicalExplanation: "Cluttered maps and busy collages blur into noise at phone size. Pick one focal subject and drop details that only read on a desktop monitor."
      },
      {
        rule: "Draw the Eye to One Element",
        technicalExplanation: "A darker edge around the frame can point attention toward the central subject. Check the thumbnail at feed size to confirm the subject is the first thing you notice."
      }
    ],
    titleFormulas: [
      {
        formula: "The [Scandal / Event] YouTube Doesn't Want You to Know",
        example: "The Silicon Valley Collapse Nobody Is Talking About",
        curiosityTrigger: "Institutional conspiracy & information gatekeeping"
      },
      {
        formula: "How [Entity] Secretly Controls [Massive System]",
        example: "How 3 Investment Funds Secretly Own Global Water",
        curiosityTrigger: "Hidden mechanics of power and money"
      },
      {
        formula: "The Rise and Disastrous Fall of [Subject]",
        example: "The Rise and Disastrous Fall of Cyberpunk 2077",
        curiosityTrigger: "Hubris and high-consequence tragedy"
      }
    ],
    packagingMistakes: [
      {
        mistake: "Placing text in the bottom-right timestamp zone",
        whyItHurts: "The video duration badge sits in the lower-right corner, where it can cover critical context.",
        theFix: "Keep all focal tension and typography out of the bottom-right corner and away from the frame edges."
      },
      {
        mistake: "Cluttering with multiple competing visual subjects",
        whyItHurts: "Two competing objects split attention at phone size and weaken the hook.",
        theFix: "Use the 'One Concept, One Subject' rule. If an element doesn't amplify the core question, delete it."
      }
    ],
    faqs: [
      {
        question: "Can faceless YouTube videos get clicks like channels with face reactions?",
        answer: "Yes. Faceless channels can earn clicks with strong visual juxtaposition — for example, a small silhouette facing a large structure — and a clear title. Faces are not required, but the subject and stakes still need to read at a glance."
      },
      {
        question: "What title length works best for video essays on mobile?",
        answer: "Titles around 40 to 50 characters usually stay visible on a phone. Longer titles can be clipped with an ellipsis, so keep the core phrase early."
      }
    ]
  },

  "cooking-culinary": {
    slug: "cooking-culinary",
    name: "Cooking & Culinary Arts",
    archetypeCode: "COOKING_CULINARY",
    subtitle: "Warm light, food texture, and appetite appeal",
    headline: "Culinary YouTube Packaging: Warm Light, Texture & Appetite Appeal",
    metaDescription: "A practical packaging guide for cooking and culinary channels: warm-light tips, thumbnail checks, title patterns, and a free feed preview.",
    targetKeywords: [
      "cooking youtube thumbnail ideas",
      "food channel packaging",
      "culinary thumbnail lighting",
      "cooking video title formula",
      "cooking video packaging guide"
    ],
    packagingTips: [
      {
        rule: "Use Warm, Natural Light",
        technicalExplanation: "Cool or greenish casts can make food look less appealing. Warm key light and natural colour on browning help a dish look fresh in the feed."
      },
      {
        rule: "Show Texture Up Close",
        technicalExplanation: "Crust, glaze, steam, and sauce texture read as freshness. Fill the frame with the dish so texture is visible at thumbnail size."
      },
      {
        rule: "Separate the Dish From the Background",
        technicalExplanation: "Kitchen clutter competes with the plate. Blur or darken the background so the finished dish is the clear focal point."
      }
    ],
    titleFormulas: [
      {
        formula: "I Made [Dish] [Extreme Number] Times to Find the Perfect Method",
        example: "I Made 50 Steaks to Find the Ultimate Method",
        curiosityTrigger: "Extreme effort and definitive authority"
      },
      {
        formula: "Stop Making This [Ingredient / Dish] Mistake Immediately",
        example: "Stop Ruining Your Garlic Like This",
        curiosityTrigger: "Fear of culinary incompetence"
      },
      {
        formula: "[Authority / Level] Reviews the Cheapest vs Most Expensive [Dish]",
        example: "Michelin Chef Tests $1 vs $100 Ramen",
        curiosityTrigger: "Price disparity and expert judgment"
      }
    ],
    packagingMistakes: [
      {
        mistake: "Using cold or desaturated fluorescent lighting",
        whyItHurts: "Cold food looks stale and unappealing, causing viewers to scroll past in the feed.",
        theFix: "Light the dish warmly and boost colour on golden browning and sauce gloss."
      },
      {
        mistake: "Writing paragraphs of text across the dish",
        whyItHurts: "Text obscures the food texture, which is the primary emotional hook for culinary content.",
        theFix: "Use 0 to 2 words maximum (e.g., 'CRISPY' or 'NEVER AGAIN'). Let the food do the work."
      }
    ],
    faqs: [
      {
        question: "Should a chef's face be in the cooking thumbnail?",
        answer: "A face helps when the chef is already the draw. For many creators, a close-up of the finished dish with visible texture and steam gives a clearer reason to click. Test both on your own channel."
      },
      {
        question: "What is a good background for food thumbnails?",
        answer: "Dark slate, matte dark wood, or a blurred neutral kitchen background can separate warm food colours from the background without drawing the eye away from the plate."
      }
    ]
  },

  "gaming-esports": {
    slug: "gaming-esports",
    name: "Gaming & Esports",
    archetypeCode: "GAMING_ESPORTS",
    subtitle: "Highlights, contrast, and clear stakes",
    headline: "Gaming YouTube Packaging: Edge, Saturation & Stakes",
    metaDescription: "A practical packaging guide for gaming and esports channels: contrast tips, thumbnail checks, title patterns, and a free feed preview.",
    targetKeywords: [
      "gaming thumbnail design",
      "minecraft thumbnail ideas",
      "esports youtube packaging",
      "gaming title formulas",
      "gaming video packaging tips"
    ],
    packagingTips: [
      {
        rule: "Outline the Character",
        technicalExplanation: "A bright rim or outline helps a character stand out from busy gameplay backgrounds when the image is small."
      },
      {
        rule: "Add Direction and Energy",
        technicalExplanation: "Diagonal poses and motion lines can make a gaming thumbnail feel active. Keep the action aimed toward the title or facecam."
      },
      {
        rule: "Check Saturation on Dark Mode",
        technicalExplanation: "Muted thumbnails can blend into a dark feed. Check that the main subject and highlight colours stay distinct against a dark background."
      }
    ],
    titleFormulas: [
      {
        formula: "I Survived [Extreme Time / Challenge] Using Only [Impossible Rule]",
        example: "I Survived 100 Days in Hardcore Minecraft as a Fish",
        curiosityTrigger: "Impossible self-imposed constraints"
      },
      {
        formula: "The [Glitch / Strategy] That Broke [Competitive Game] Forever",
        example: "The Weapon That Got Banned From Warzone Forever",
        curiosityTrigger: "Exploitation of game mechanics and unfair advantage"
      },
      {
        formula: "They Banned Me for Using This Impossible Strategy",
        example: "I Reached Rank 1 Using an Illegal Strategy",
        curiosityTrigger: "Forbidden knowledge and elite mastery"
      }
    ],
    packagingMistakes: [
      {
        mistake: "Using raw, unedited gameplay screenshots",
        whyItHurts: "Raw screenshots lack edge separation and look like visual mush on mobile feed resolutions.",
        theFix: "Extract character models, upscale with anti-aliasing, add a glowing rim border, and blur or darken the background map."
      },
      {
        mistake: "Placing small game HUD numbers in corners",
        whyItHurts: "Small game HUD numbers are hard to read on a phone and can be covered by the timestamp.",
        theFix: "Recreate critical stats as large, high-contrast badges in the upper half of the frame."
      }
    ],
    faqs: [
      {
        question: "How do gaming creators stand out when dozens cover the same game update?",
        answer: "By packaging the unique emotional narrative or constraint rather than the update itself. Instead of 'Minecraft 1.21 Update Gameplay', try 'I Trapped 50 Players in the New 1.21 Vault'."
      },
      {
        question: "Does a webcam facecam in the thumbnail help gaming CTR?",
        answer: "It helps when the expression matches the video's stakes — shock, tension, disbelief. A mild smile often takes up space without adding anything. Test it against a no-face version."
      }
    ]
  },

  "tech-reviews": {
    slug: "tech-reviews",
    name: "Tech & Hardware Reviews",
    archetypeCode: "TECH_REVIEWS",
    subtitle: "Clean product shots and skeptical hooks",
    headline: "Tech YouTube Packaging: Clear Product Shots & Contrarian Hooks",
    metaDescription: "A practical packaging guide for tech and hardware review channels: thumbnail checks, title patterns, common mistakes, and a free feed preview.",
    targetKeywords: [
      "tech thumbnail design",
      "tech review youtube packaging",
      "gadget thumbnail lighting",
      "tech review title formulas",
      "tech review thumbnail guide"
    ],
    packagingTips: [
      {
        rule: "Isolate the Device",
        technicalExplanation: "A clean silhouette of the phone, laptop, or camera against a plain background reads faster than a cluttered desk scene. Check edges at phone size."
      },
      {
        rule: "Keep Overlay Text Short",
        technicalExplanation: "One to three words is usually enough on a tech thumbnail. Long spec lines are unreadable at feed size."
      },
      {
        rule: "Light the Edges",
        technicalExplanation: "A rim highlight along chamfers and glass edges shows the build quality and separates the device from a dark background."
      }
    ],
    titleFormulas: [
      {
        formula: "[Product Name] Review: I Was Completely Wrong",
        example: "M4 MacBook Pro Review: I Was Completely Wrong",
        curiosityTrigger: "Contrarian subversion of popular consensus"
      },
      {
        formula: "Don't Buy [Product Name] Until You Watch This",
        example: "Don't Buy the iPhone 16 Pro Until You See This",
        curiosityTrigger: "Buyer remorse prevention & urgent warning"
      },
      {
        formula: "The Truth About [Product] After [Time Period] of Real Use",
        example: "The Truth About Apple Vision Pro After 6 Months",
        curiosityTrigger: "Unbiased long-term reality vs honeymoon hype"
      }
    ],
    packagingMistakes: [
      {
        mistake: "Placing manufacturer spec sheets or bullet points on thumbnail",
        whyItHurts: "Viewers scroll past spec walls; specs are impossible to read at smartphone thumbnail size.",
        theFix: "Show one dramatic close-up of the hardware defect, port, or design change with a single 1-word punchline."
      },
      {
        mistake: "Cloning the exact Apple or Samsung press-render look",
        whyItHurts: "Viewers may read it as a paid advertisement and scroll past it in their feed.",
        theFix: "Use real in-hand or studio lighting rather than sterile PR-style stock photos."
      }
    ],
    faqs: [
      {
        question: "Why do skeptical tech review titles often earn clicks?",
        answer: "Tech purchases involve real financial risk. Viewers are often more motivated to avoid a costly mistake than to hear generic praise, so a skeptical framing can be more useful to them."
      },
      {
        question: "What thumbnail detail matters most for hardware reviews?",
        answer: "Device scale and depth. Showing the device in hand or under strong rim lighting makes its size and build quality readable at a glance."
      }
    ]
  },

  "anime-animation": {
    slug: "anime-animation",
    name: "Anime & Animation Analysis",
    archetypeCode: "ANIME_ANIMATION",
    subtitle: "Sharp linework, emotional peaks, and story hooks",
    headline: "Anime & Pop Culture Packaging: Sharp Linework & Emotional Peaks",
    metaDescription: "A practical packaging guide for anime and animation analysis channels: thumbnail checks, title patterns, common mistakes, and a free feed preview.",
    targetKeywords: [
      "anime thumbnail design",
      "anime video essay packaging",
      "animation youtube titles",
      "pop culture thumbnail contrast",
      "anime video thumbnail guide"
    ],
    packagingTips: [
      {
        rule: "Keep Linework Sharp",
        technicalExplanation: "Pick a frame where character eyes and expressions stay readable after scaling down to phone size."
      },
      {
        rule: "Pick the Emotional Peak",
        technicalExplanation: "High-contrast expressions — wide eyes, shadow, tears, or a silhouette — usually read better than a neutral dialogue frame."
      },
      {
        rule: "Hold Back the Answer",
        technicalExplanation: "Shadowing a face or hiding one part of the scene can create a question in the viewer's mind. Show the tension without showing the resolution."
      }
    ],
    titleFormulas: [
      {
        formula: "The Dark Philosophy Behind [Anime / Arc]",
        example: "The Terrifying Philosophy Behind Attack on Titan's Ending",
        curiosityTrigger: "Deep thematic revelation"
      },
      {
        formula: "Why [Creator / Studio] Broke All the Rules in [Scene / Series]",
        example: "Why Studio MAPPA Nearly Collapsed Making Jujutsu Kaisen Season 2",
        curiosityTrigger: "Behind-the-scenes industry drama and sacrifice"
      },
      {
        formula: "The Unforgivable Betrayal of [Character]",
        example: "The Tragic Betrayal of Itachi Uchiha",
        curiosityTrigger: "Moral conflict and heartbreak"
      }
    ],
    packagingMistakes: [
      {
        mistake: "Picking a blurry mid-motion frame from the episode",
        whyItHurts: "Motion blur looks like low video quality in the feed, weakening viewer confidence.",
        theFix: "Select a clean key frame or redraw critical lines to keep the artwork sharp."
      },
      {
        mistake: "Spoiling the entire plot twist on the thumbnail canvas",
        whyItHurts: "If the thumbnail answers the question completely, the viewer doesn't need to watch the video.",
        theFix: "Show the tension without showing the resolution. Create a question that demands an answer."
      }
    ],
    faqs: [
      {
        question: "How do anime video essayists handle copyright on thumbnails?",
        answer: "Common practice is commentary-style editing: combining isolated layers, colour grading, adding depth blur or new background lighting, and original typography. For copyright questions, follow YouTube's rules and the law in your jurisdiction."
      },
      {
        question: "Should text be used on anime thumbnails?",
        answer: "One to three words is usually enough (e.g., 'MONSTER', 'HE LIED', 'THE REAL ENDING'). The anime title belongs in the video title rather than repeated on the thumbnail."
      }
    ]
  },

  "personality-vlog": {
    slug: "personality-vlog",
    name: "Personality & Lifestyle Vlogs",
    archetypeCode: "PERSONALITY_VLOG",
    subtitle: "Eye contact, real emotion, and honest moments",
    headline: "Personality & Lifestyle Packaging: Eye Contact & Real Emotion",
    metaDescription: "A practical packaging guide for vlogs and personality channels: thumbnail checks, title patterns, common mistakes, and a free feed preview.",
    targetKeywords: [
      "vlog thumbnail ideas",
      "lifestyle youtube packaging",
      "eyeline in youtube thumbnails",
      "daily vlog title formulas",
      "how to package lifestyle videos"
    ],
    packagingTips: [
      {
        rule: "Give the Face Room — If You Use One",
        technicalExplanation: "When a face is on the thumbnail, it should be large enough to read at phone size. If it is too small or crowded by props, the expression disappears."
      },
      {
        rule: "Use Eye Direction",
        technicalExplanation: "If the person looks toward a prop or title, the viewer's eye tends to follow. Looking straight at the camera can build direct connection. Choose one."
      },
      {
        rule: "Keep Skin Tones Natural",
        technicalExplanation: "Heavy orange filters look artificial and can reduce trust. Natural warmth keeps the thumbnail looking like a real moment."
      }
    ],
    titleFormulas: [
      {
        formula: "We Need to Talk About What Just Happened",
        example: "We Need to Talk About What Happened in Tokyo",
        curiosityTrigger: "Intimate vulnerability and urgent announcement"
      },
      {
        formula: "I Tried Living Like [Public Figure] for [Time Period]",
        example: "I Tried Living Like a Billionaire for 7 Days",
        curiosityTrigger: "Extreme experiential empathy"
      },
      {
        formula: "Why I Finally Left [City / Career / Relationship]",
        example: "Why I Finally Left Los Angeles Forever",
        curiosityTrigger: "Major life pivot and closure"
      }
    ],
    packagingMistakes: [
      {
        mistake: "Posing with a generic fake YouTube shock face ('O-Mouth')",
        whyItHurts: "Many viewers are tired of exaggerated shock expressions and read them as clickbait.",
        theFix: "Use candid, mid-action frames with subtle, genuine expressions — curiosity, contemplation, real laughter."
      },
      {
        mistake: "Titles that read like internal diary entries ('Day 42 In Bali')",
        whyItHurts: "Casual feed viewers do not care what day of your trip it is. They care about what happened that relates to them.",
        theFix: "Frame the title around the universal tension or unexpected lesson ('What Nobody Tells You About Moving to Bali')."
      }
    ],
    faqs: [
      {
        question: "How do vlogs compete with high-budget video essays in recommendations?",
        answer: "Through intimacy. A thumbnail with natural lighting, eye contact, and an honest emotional hook can stand out next to polished corporate thumbnails because it feels human."
      },
      {
        question: "Does face direction in the thumbnail matter?",
        answer: "Viewers tend to look at human eyes first, then follow where those eyes look. If the eyes in your thumbnail look at a prop or a title, viewers often look there next."
      }
    ]
  },
}

export function getAllNicheSlugs(): string[] {
  return Object.keys(NICHE_PACKAGING_DATA)
}

export function getNicheData(slug: string): NicheBenchmark | undefined {
  return NICHE_PACKAGING_DATA[slug]
}
