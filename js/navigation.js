
/* =========================================
   SYNTRA - Navigation Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const CONFIG = window.SYNTRA_CONFIG;

  if (!CONFIG) {
    console.error("SYNTRA Navigation: Configuration missing.");
    return;
  }

  const Navigation = {
    initialized: false,

    getCurrentPage() {
      return document.body.dataset.page || "home";
    },

    getBasePath() {
      return this.getCurrentPage() === "field" ? "../" : "./";
    },

    getNavigationItems() {
      return Array.isArray(CONFIG.navigation)
        ? CONFIG.navigation
        : [];
    },

    escapeHTML(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      })[char]);
    },

    getLink(path) {
      return this.getBasePath() + path;
    },

    render() {
      const currentPage = this.getCurrentPage();

      const items = this.getNavigationItems()
        .map(item => {
          const active = currentPage === item.id;

          return `
            <a
              class="nav-link ${active ? "active" : ""}"
              href="${this.escapeHTML(this.getLink(item.url))}"
              ${active ? 'aria-current="page"' : ""}
            >
              ${this.escapeHTML(item.title)}
            </a>
          `;
        })
        .join("");

      return `
        <header class="site-header">

          <a class="brand"
             href="${this.escapeHTML(this.getLink("index.html"))}"
             aria-label="SYNTRA - الرئيسية">

            <span class="brand-mark">S</span>
            <span>SYNTRA</span>
          </a>

          <button
            class="mobile-nav-toggle"
            type="button"
            aria-label="فتح قائمة التنقل"
            aria-expanded="false"
            aria-controls="syntra-navigation"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <nav
            class="main-navigation"
            id="syntra-navigation"
            aria-label="التنقل الرئيسي"
          >
            ${items}
          </nav>

          <a
            class="header-profile"
            href="${this.escapeHTML(this.getLink("dashboard.html"))}"
          >
            مستواي
          </a>

        </header>
      `;
    },

    closeMenu(header) {
      const button = header.querySelector(
        ".mobile-nav-toggle"
      );

      const navigation = header.querySelector(
        ".main-navigation"
      );

      if (!button || !navigation) return;

      button.setAttribute("aria-expanded", "false");
      button.setAttribute(
        "aria-label",
        "فتح قائمة التنقل"
      );

      navigation.classList.remove("is-open");
      header.classList.remove("menu-open");
    },

    toggleMenu(header) {
      const button = header.querySelector(
        ".mobile-nav-toggle"
      );

      const navigation = header.querySelector(
        ".main-navigation"
      );

      if (!button || !navigation) return;

      const isOpen =
        button.getAttribute("aria-expanded") === "true";

      button.setAttribute(
        "aria-expanded",
        String(!isOpen)
      );

      button.setAttribute(
        "aria-label",
        isOpen ? "فتح قائمة التنقل" : "إغلاق قائمة التنقل"
      );

      navigation.classList.toggle("is-open", !isOpen);
      header.classList.toggle("menu-open", !isOpen);
    },

    bindEvents() {
      const header = document.querySelector(".site-header");

      if (!header) return;

      const button = header.querySelector(
        ".mobile-nav-toggle"
      );

      const navigation = header.querySelector(
        ".main-navigation"
      );

      if (!button || !navigation) return;

      button.addEventListener("click", () => {
        this.toggleMenu(header);
      });

      navigation.addEventListener("click", event => {
        if (event.target.closest("a")) {
          this.closeMenu(header);
        }
      });

      document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
          this.closeMenu(header);
        }
      });

      document.addEventListener("click", event => {
        if (!header.contains(event.target)) {
          this.closeMenu(header);
        }
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
          this.closeMenu(header);
        }
      });
    },

    init() {
      if (this.initialized) return;

      this.initialized = true;

      this.bindEvents();

      console.log(
        "SYNTRA: Navigation engine initialized."
      );
    }
  };

  window.SYNTRA_NAVIGATION = Navigation;

})();
