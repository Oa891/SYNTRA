
/* =========================================
   SYNTRA - Main Application Engine
   Version: 2.0.0
   ========================================= */

(() => {
  "use strict";

  /* ---------- Core Dependencies ---------- */

  const CONFIG = window.SYNTRA_CONFIG;
  const STORAGE = window.SYNTRA_STORAGE;

  if (!CONFIG || !STORAGE) {
    console.error("SYNTRA: Configuration or Storage is missing.");
    return;
  }

  const app = document.getElementById("app");

  if (!app) {
    console.error("SYNTRA: App container was not found.");
    return;
  }

  const body = document.body;
  const root = document.documentElement;

  const currentPage = body.dataset.page || "home";
  const currentField = body.dataset.field || "";
  const isFieldPage = currentPage === "field";
  const basePath = isFieldPage ? "../" : "./";

  const safeArray = (value) =>
    Array.isArray(value) ? value : [];

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);

  const link = (path) => basePath + path;

  const getField = (id) =>
    safeArray(CONFIG.fields).find((field) => field.id === id);

  const getEngine = (name) => window[name] || null;

  function callEngine(name, method, ...args) {
    const engine = getEngine(name);

    if (!engine || typeof engine[method] !== "function") {
      return null;
    }

    try {
      return engine[method](...args);
    } catch (error) {
      console.error(`SYNTRA: ${name}.${method} failed.`, error);
      return null;
    }
  }

  /* ---------- Navigation ---------- */

  function renderNavigation() {
    const items = safeArray(CONFIG.navigation);

    const navigationItems = items.map((item) => {
      const active =
        currentPage === item.id ||
        (currentPage === "career" && item.id === "career-guide");

      return `
        <a
          class="nav-link ${active ? "active" : ""}"
          href="${escapeHTML(link(item.url))}"
          ${active ? 'aria-current="page"' : ""}
        >
          ${escapeHTML(item.title)}
        </a>
      `;
    }).join("");

    return `
      <header class="site-header">
        <a class="brand" href="${escapeHTML(link("index.html"))}">
          <span class="brand-mark">S</span>
          <span>SYNTRA</span>
        </a>

        <nav class="main-navigation" aria-label="التنقل الرئيسي">
          ${navigationItems}
        </nav>

        <a class="header-profile" href="${escapeHTML(link("dashboard.html"))}">
          مستواي
        </a>
      </header>
    `;
  }

  /* ---------- Field Cards ---------- */

  function renderFieldCard(field) {
    if (!field || typeof field !== "object") return "";

    return `
      <article class="field-card"
        style="--field-color:${escapeHTML(field.color)}">

        <div class="field-icon">${escapeHTML(field.icon)}</div>

        <span class="field-abbreviation">
          ${escapeHTML(field.abbreviation)}
        </span>

        <h3>${escapeHTML(field.name)}</h3>

        <p class="field-english">
          ${escapeHTML(field.english)}
        </p>

        <p>${escapeHTML(field.description)}</p>

        <a class="primary-button"
           href="${escapeHTML(link(field.url))}">
          استكشف المجال
          <span aria-hidden="true">←</span>
        </a>
      </article>
    `;
  }

  function renderFields() {
    return `
      <section class="fields-section">
        <div class="section-heading">
          <span class="eyebrow">TECHNOLOGY UNIVERSE</span>
          <h2>اكتشف عوالم التكنولوجيا</h2>
          <p>اختر المجال الذي تريد استكشافه وابدأ رحلتك التعليمية.</p>
        </div>

        <div class="fields-grid">
          ${safeArray(CONFIG.fields).map(renderFieldCard).join("")}
        </div>
      </section>
    `;
  }

  /* ---------- Home ---------- */

  function renderHome() {
    return `
      <main>
        <section class="hero-section">
          <div class="hero-content">
            <span class="eyebrow">THE FUTURE STARTS HERE</span>

            <h1>
              مستقبلك في
              <span class="gradient-text">عالم التكنولوجيا</span>
              يبدأ من هنا.
            </h1>

            <p>
              منصة تعليمية لاكتشاف علوم التكنولوجيا وتخصصاتها،
              وبناء مهاراتك من الأساسيات إلى المستويات المتقدمة.
            </p>

            <div class="hero-actions">
              <a class="primary-button" href="${escapeHTML(link("learning.html"))}">
                ابدأ رحلتك التعليمية
              </a>

              <a class="secondary-button" href="${escapeHTML(link("career-guide.html"))}">
                اكتشف مسارك المناسب
              </a>
            </div>
          </div>

          <div class="hero-visual" aria-hidden="true">
            <div class="orbit orbit-one"></div>
            <div class="orbit orbit-two"></div>
            <div class="orbit-core">S</div>
            <div class="orbit-node node-one">AI</div>
            <div class="orbit-node node-two">DEV</div>
            <div class="orbit-node node-three">NET</div>
          </div>
        </section>

        ${renderFields()}
      </main>
    `;
  }

  /* ---------- Learning ---------- */

  function renderLearning() {
    return `
      <main class="page-container">
        <section class="page-heading">
          <span class="eyebrow">LEARNING CENTER</span>
          <h1>مركز التعلم</h1>
          <p>استكشف المجالات واختر التخصص الذي تريد دراسته.</p>
        </section>

        ${renderFields()}
      </main>
    `;
  }

  /* ---------- Field Page ---------- */

  function renderFieldPage() {
    const field = getField(currentField);

    if (!field) {
      return `
        <main class="page-container">
          <h1>المجال غير موجود</h1>
          <p>لم نتمكن من العثور على بيانات هذا المجال.</p>
          <a class="primary-button" href="${escapeHTML(link("learning.html"))}">
            العودة إلى المجالات
          </a>
        </main>
      `;
    }

    return `
      <main class="page-container field-page"
        style="--field-color:${escapeHTML(field.color)}">

        <a class="back-link" href="${escapeHTML(link("learning.html"))}">
          ← العودة إلى مركز التعلم
        </a>

        <section class="field-hero">
          <div class="field-icon large-icon">
            ${escapeHTML(field.icon)}
          </div>

          <span class="eyebrow">
            ${escapeHTML(field.abbreviation)}
          </span>

          <h1>${escapeHTML(field.name)}</h1>

          <p class="field-english">
            ${escapeHTML(field.english)}
          </p>

          <p>${escapeHTML(field.description)}</p>

          <a class="primary-button"
             href="${escapeHTML(link("learning.html"))}">
            استكشف الدروس
          </a>
        </section>

        <section class="field-overview">
          <h2>عن هذا المجال</h2>
          <p>
            ستتعرف خلال رحلتك على المفاهيم الأساسية،
            والتخصصات الفرعية، والأدوات المستخدمة،
            والتطبيقات العملية المرتبطة بهذا المجال.
          </p>
        </section>

        <section class="field-overview">
          <h2>ماذا ستتعلم؟</h2>

          <div class="overview-grid">
            <article class="overview-card">
              <h3>المفاهيم الأساسية</h3>
              <p>فهم المبادئ والمصطلحات الرئيسية للمجال.</p>
            </article>

            <article class="overview-card">
              <h3>التخصصات والفروع</h3>
              <p>اكتشاف المسارات والتخصصات المرتبطة به.</p>
            </article>

            <article class="overview-card">
              <h3>التطبيق العملي</h3>
              <p>التعرف على الأدوات والمشروعات التعليمية.</p>
            </article>
          </div>
        </section>
      </main>
    `;
  }

  /* ---------- Dashboard ---------- */

  function renderDashboard() {
    const progress = STORAGE.getProgress() || {};

    const lessons = safeArray(progress.completedLessons);
    const units = safeArray(progress.completedUnits);
    const assessments = safeArray(progress.assessments);
    const achievements = safeArray(progress.achievements);

    return `
      <main class="page-container">
        <section class="page-heading">
          <span class="eyebrow">YOUR LEARNING JOURNEY</span>
          <h1>لوحة مستواي</h1>
          <p>تابع تقدمك وإنجازاتك التعليمية.</p>
        </section>

        <div class="overview-grid">
          <article class="overview-card">
            <h3>الدروس المكتملة</h3>
            <strong>${lessons.length}</strong>
          </article>

          <article class="overview-card">
            <h3>الوحدات المكتملة</h3>
            <strong>${units.length}</strong>
          </article>

          <article class="overview-card">
            <h3>الاختبارات</h3>
            <strong>${assessments.length}</strong>
          </article>

          <article class="overview-card">
            <h3>الإنجازات</h3>
            <strong>${achievements.length}</strong>
          </article>
        </div>

        <section class="field-overview">
          <h2>المجالات المتاحة</h2>
          ${renderFields()}
        </section>
      </main>
    `;
  }

  /* ---------- Career Guide ---------- */

  function renderCareerGuide() {
    return `
      <main class="page-container">
        <section class="page-heading">
          <span class="eyebrow">CAREER DISCOVERY</span>
          <h1>اكتشف مسارك التقني</h1>
          <p>
            ابدأ باستكشاف المجالات المختلفة،
            واختر ما يتوافق مع اهتماماتك وأهدافك.
          </p>
        </section>

        ${renderFields()}
      </main>
    `;
  }

  /* ---------- Independent Page Views ---------- */

  const pageInfo = {
    games: {
      eyebrow: "LEARNING GAMES",
      title: "عالم الألعاب التعليمية",
      description: "مساحة مخصصة للتحديات والألعاب التقنية.",
      message: "سيتم بناء الألعاب والتحديات التفاعلية هنا."
    },
    explore: {
      eyebrow: "EXPLORE TECHNOLOGY",
      title: "استكشف التكنولوجيا",
      description: "اكتشف العلوم والتخصصات والتقنيات الجديدة.",
      message: "استكشف المجالات التقنية المتاحة."
    },
    tools: {
      eyebrow: "TOOLS & SOFTWARE",
      title: "الأدوات والبرمجيات",
      description: "مساحة للتعرف على البرامج والأدوات التقنية.",
      message: "سيتم تنظيم الأدوات والبرمجيات حسب التخصص."
    },
    library: {
      eyebrow: "KNOWLEDGE LIBRARY",
      title: "المكتبة والمصادر",
      description: "مصادر ومراجع تعليمية تساعدك في رحلة التعلم.",
      message: "سيتم عرض المصادر التعليمية الموثوقة هنا."
    },
    news: {
      eyebrow: "TECHNOLOGY NEWS",
      title: "الأخبار والتحديثات",
      description: "متابعة التطورات التقنية بعد التحقق من مصادرها.",
      message: "سيتم عرض الأخبار بعد مراجعة مصادرها."
    },
    settings: {
      eyebrow: "PLATFORM SETTINGS",
      title: "الإعدادات",
      description: "إدارة تفضيلات المنصة.",
      message: "إعدادات المظهر واللغة والصوت وإمكانية الوصول."
    }
  };

  function renderGenericPage() {
    const info = pageInfo[currentPage] || {
      eyebrow: "SYNTRA PLATFORM",
      title: "SYNTRA",
      description: "اكتشف عالم التكنولوجيا.",
      message: "المحتوى قيد التجهيز."
    };

    const showFields = ["explore"].includes(currentPage);

    return `
      <main class="page-container">
        <section class="page-heading">
          <span class="eyebrow">${escapeHTML(info.eyebrow)}</span>
          <h1>${escapeHTML(info.title)}</h1>
          <p>${escapeHTML(info.description)}</p>
        </section>

        <section class="field-overview">
          <p>${escapeHTML(info.message)}</p>
        </section>

        ${showFields ? renderFields() : ""}
      </main>
    `;
  }

  /* ---------- Footer ---------- */

  function renderFooter() {
    return `
      <footer class="site-footer">
        <div class="footer-brand">SYNTRA</div>
        <p>اكتشف المعرفة. ابنِ المهارة. اصنع المستقبل.</p>
        <span>© ${new Date().getFullYear()} SYNTRA</span>
      </footer>
    `;
  }

  /* ---------- Page Rendering ---------- */

  function renderPage() {
    switch (currentPage) {
      case "home":
        return renderHome();

      case "learning":
        return renderLearning();

      case "field":
        return renderFieldPage();

      case "dashboard":
        return renderDashboard();

      case "career-guide":
      case "career":
        return renderCareerGuide();

      default:
        return renderGenericPage();
    }
  }

  /* ---------- Engine Initialization ---------- */

  function initializeEngines() {
    // Theme
    callEngine("SYNTRA_THEME", "init");

    // Language
    callEngine("SYNTRA_LANGUAGE", "init");

    // Accessibility
    callEngine("SYNTRA_ACCESSIBILITY", "init");

    // Navigation
    callEngine("SYNTRA_NAVIGATION", "init");

    // Progress
    callEngine("SYNTRA_PROGRESS", "init");

    // Dashboard
    callEngine("SYNTRA_DASHBOARD", "init");

    // Notifications
    callEngine("SYNTRA_NOTIFICATIONS", "init");

    // Audio: initialize controls without enabling playback.
    callEngine("SYNTRA_AUDIO", "init");

    // Animations: only the dedicated animation engine is used.
    const field = getField(currentField);

    if (field) {
      callEngine("SYNTRA_ANIMATIONS", "setField", field.id);
      callEngine("SYNTRA_ANIMATIONS", "setColor", field.color);
    }

    callEngine("SYNTRA_ANIMATIONS", "init");
  }

  /* ---------- Application Startup ---------- */

  function start() {
    try {
      app.innerHTML = `
        ${renderNavigation()}
        ${renderPage()}
        ${renderFooter()}
      `;

      initializeEngines();

      root.dataset.syntraReady = "true";

      console.log("SYNTRA: Application initialized.");
    } catch (error) {
      console.error("SYNTRA: Application startup failed.", error);

      app.innerHTML = `
        <main class="page-container">
          <h1>حدث خطأ أثناء تشغيل المنصة</h1>
          <p>يرجى تحديث الصفحة والمحاولة مرة أخرى.</p>
        </main>
      `;
    }
  }

  start();

})();
