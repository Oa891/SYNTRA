
/* =========================================
   SYNTRA - Main Configuration
   Version: 1.1.0
   ========================================= */

window.SYNTRA_CONFIG = {
  name: "SYNTRA",
  version: "1.1.0",

  language: "ar",
  direction: "rtl",

  supportedLanguages: ["ar", "en"],

  navigation: [
    {
      id: "home",
      title: "الرئيسية",
      url: "index.html"
    },
    {
      id: "learning",
      title: "التعلم",
      url: "learning.html"
    },
    {
      id: "dashboard",
      title: "مستواي",
      url: "dashboard.html"
    },
    {
      id: "games",
      title: "الألعاب والتحديات",
      url: "games.html"
    },
    {
      id: "explore",
      title: "استكشف",
      url: "explore.html"
    },
    {
      id: "tools",
      title: "الأدوات والبرامج",
      url: "tools.html"
    },
    {
      id: "library",
      title: "المكتبة",
      url: "library.html"
    },
    {
      id: "news",
      title: "الأخبار والتحديثات",
      url: "news.html"
    },
    {
      id: "career-guide",
      title: "الدليل المهني",
      url: "career-guide.html"
    },
    {
      id: "settings",
      title: "الإعدادات",
      url: "settings.html"
    }
  ],

  fields: [
    {
      id: "artificial-intelligence",
      name: "الذكاء الاصطناعي",
      title: "الذكاء الاصطناعي",
      english: "Artificial Intelligence",
      englishName: "Artificial Intelligence",
      abbreviation: "AI",
      icon: "◈",
      color: "#38bdf8",
      description: "دراسة الأنظمة القادرة على تنفيذ مهام تتطلب عادةً ذكاءً بشريًا.",
      url: "fields/artificial-intelligence.html",
      category: "علوم الحوسبة"
    },

    {
      id: "cybersecurity",
      name: "الأمن السيبراني",
      title: "الأمن السيبراني",
      english: "Cybersecurity",
      englishName: "Cybersecurity",
      abbreviation: "Cyber",
      icon: "⬡",
      color: "#a78bfa",
      description: "حماية الأنظمة والشبكات والبيانات من المخاطر الرقمية.",
      url: "fields/cybersecurity.html",
      category: "الأمن والحماية"
    },

    {
      id: "programming",
      name: "علوم البرمجة",
      title: "علوم البرمجة",
      english: "Programming",
      englishName: "Programming",
      abbreviation: "DEV",
      icon: "⌘",
      color: "#34d399",
      description: "تصميم البرامج وكتابة الشيفرات وبناء الحلول البرمجية.",
      url: "fields/programming.html",
      category: "تطوير البرمجيات"
    },

    {
      id: "networking",
      name: "الشبكات والاتصالات",
      title: "الشبكات والاتصالات",
      english: "Networking & Telecommunications",
      englishName: "Networking & Telecommunications",
      abbreviation: "NET",
      icon: "⌁",
      color: "#fbbf24",
      description: "دراسة اتصال الأجهزة وتبادل البيانات والبنية الشبكية.",
      url: "fields/networking.html",
      category: "البنية التحتية"
    },

    {
      id: "robotics",
      name: "الروبوتات والأتمتة",
      title: "الروبوتات والأتمتة",
      english: "Robotics & Automation",
      englishName: "Robotics & Automation",
      abbreviation: "ROB",
      icon: "⚙",
      color: "#fb7185",
      description: "بناء الأنظمة الروبوتية والآلات الذكية والعمليات الآلية.",
      url: "fields/robotics.html",
      category: "الهندسة والتقنيات"
    },

    {
      id: "cloud-computing",
      name: "الحوسبة السحابية",
      title: "الحوسبة السحابية",
      english: "Cloud Computing",
      englishName: "Cloud Computing",
      abbreviation: "CLOUD",
      icon: "☁",
      color: "#60a5fa",
      description: "استخدام موارد الحوسبة والتخزين والخدمات عبر الإنترنت.",
      url: "fields/cloud-computing.html",
      category: "البنية التحتية"
    },

    {
      id: "data-science",
      name: "علم البيانات",
      title: "علم البيانات",
      english: "Data Science & Analytics",
      englishName: "Data Science & Analytics",
      abbreviation: "DS",
      icon: "▥",
      color: "#c084fc",
      description: "استخراج المعرفة والأنماط من البيانات باستخدام التحليل والإحصاء.",
      url: "fields/data-science.html",
      category: "البيانات والتحليل"
    }
  ],

  settings: {
    defaultTheme: "dark",
    defaultLanguage: "ar",
    audioEnabled: false,
    soundEffectsEnabled: false,
    volume: 0.35,
    soundscape: "calm"
  }
};
