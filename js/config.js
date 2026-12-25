
/* =========================================
   SYNTRA - Main Configuration
   ========================================= */

window.SYNTRA_CONFIG = {
  name: "SYNTRA",
  version: "1.0.0",
  language: "ar",
  direction: "rtl",

  navigation: [
    { id: "home", title: "الرئيسية", url: "index.html" },
    { id: "learning", title: "التعلم", url: "learning.html" },
    { id: "dashboard", title: "مستواي", url: "dashboard.html" },
    { id: "games", title: "الألعاب", url: "games.html" },
    { id: "explore", title: "استكشف", url: "explore.html" },
    { id: "tools", title: "الأدوات", url: "tools.html" },
    { id: "library", title: "المكتبة", url: "library.html" },
    { id: "news", title: "الأخبار", url: "news.html" },
    { id: "settings", title: "الإعدادات", url: "settings.html" }
  ],

  fields: [
    {
      id: "artificial-intelligence",
      name: "الذكاء الاصطناعي",
      english: "Artificial Intelligence",
      abbreviation: "AI",
      icon: "◈",
      color: "#38bdf8",
      description: "دراسة الأنظمة القادرة على تنفيذ مهام تتطلب عادةً ذكاءً بشريًا.",
      url: "fields/artificial-intelligence.html"
    },
    {
      id: "cybersecurity",
      name: "الأمن السيبراني",
      english: "Cybersecurity",
      abbreviation: "Cyber",
      icon: "⬡",
      color: "#a78bfa",
      description: "حماية الأنظمة والشبكات والبيانات من المخاطر الرقمية.",
      url: "fields/cybersecurity.html"
    },
    {
      id: "programming",
      name: "علوم البرمجة",
      english: "Programming",
      abbreviation: "DEV",
      icon: "⌘",
      color: "#34d399",
      description: "تصميم البرامج وكتابة الشيفرات وبناء الحلول البرمجية.",
      url: "fields/programming.html"
    },
    {
      id: "networking",
      name: "الشبكات والاتصالات",
      english: "Networking & Telecommunications",
      abbreviation: "NET",
      icon: "⌁",
      color: "#fbbf24",
      description: "دراسة اتصال الأجهزة وتبادل البيانات والبنية الشبكية.",
      url: "fields/networking.html"
    },
    {
      id: "robotics",
      name: "الروبوتات والأتمتة",
      english: "Robotics & Automation",
      abbreviation: "ROB",
      icon: "⚙",
      color: "#fb7185",
      description: "بناء الأنظمة الروبوتية والآلات الذكية والعمليات الآلية.",
      url: "fields/robotics.html"
    },
    {
      id: "cloud-computing",
      name: "الحوسبة السحابية",
      english: "Cloud Computing",
      abbreviation: "CLOUD",
      icon: "☁",
      color: "#60a5fa",
      description: "استخدام موارد الحوسبة والتخزين والخدمات عبر الإنترنت.",
      url: "fields/cloud-computing.html"
    },
    {
      id: "data-science",
      name: "علم البيانات",
      english: "Data Science & Analytics",
      abbreviation: "DS",
      icon: "▥",
      color: "#c084fc",
      description: "استخراج المعرفة والأنماط من البيانات باستخدام التحليل والإحصاء.",
      url: "fields/data-science.html"
    }
  ],

  settings: {
    defaultTheme: "dark",
    defaultLanguage: "ar",
    audioEnabled: false,
    soundEffectsEnabled: false
  }
};
