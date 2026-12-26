
/* =========================================
   SYNTRA - Advanced Navigation Engine
   Version: 2.0.0
   ========================================= */

(() => {
  "use strict";

  const CONFIG = window.SYNTRA_CONFIG;

  if (!CONFIG) {
    console.error(
      "SYNTRA Navigation: Configuration missing."
    );
    return;
  }

  const Navigation = {
    initialized: false,
    header: null,
    listeners: [],
    mediaQuery: null,

    /* ---------- Page Information ---------- */

    getCurrentPage() {
      return document.body.dataset.page || "home";
    },

    getBasePath() {
      return this.getCurrentPage() === "field"
        ? "../"
        : "./";
    },

    getNavigationItems() {
      return Array.isArray(CONFIG.navigation)
        ? CONFIG.navigation.filter(
            item =>
              item &&
              typeof item.id === "string" &&
              typeof item.url === "string"
          )
        : [];
    },

    /* ---------- Helpers ---------- */

    escapeHTML(value) {
      return String(value ?? "").replace(
        /[&<>"']/g,
        char => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;"
        })[char]
      );
    },

    getLink(path) {
      return this.getBasePath() + path;
    },

    /* ---------- Rendering ---------- */

    render() {
      const currentPage = this.getCurrentPage();

      const items = this.getNavigationItems()
        .map(item => {
          const active = currentPage === item.id;

          return `
            <a
              class="nav-link ${active ? "active" : ""}"
              href="${this.escapeHTML(
                this.getLink(item.url)
              )}"
              ${active ? 'aria-current="page"' : ""}
            >
              ${this.escapeHTML(item.title)}
            </a>
          `;
        })
        .join("");

      return `
        <header class="site-header">

          <a
            class="brand"
            href="${this.escapeHTML(
              this.getLink("index.html")
            )}"
            aria-label="SYNTRA - الرئيسية"
          >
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
            href="${this.escapeHTML(
              this.getLink("dashboard.html")
            )}"
          >
            مستواي
          </a>

        </header>
      `;
    },

    /* ---------- Event Helpers ---------- */

    addListener(target, event, handler, options) {
      if (!target) return;

      target.addEventListener(
        event,
        handler,
        options
      );

      this.listeners.push({
        target,
        event,
        handler,
        options
      });
    },

    /* ---------- Menu Controls ---------- */

    closeMenu() {
      if (!this.header) return;

      const button = this.header.querySelector(
        ".mobile-nav-toggle"
      );

      const navigation = this.header.querySelector(
        ".main-navigation"
      );

      if (!button || !navigation) return;

      button.setAttribute("aria-expanded", "false");

      button.setAttribute(
        "aria-label",
        "فتح قائمة التنقل"
      );

      navigation.classList.remove("is-open");

      this.header.classList.remove("menu-open");
    },

    openMenu() {
      if (!this.header) return;

      const button = this.header.querySelector(
        ".mobile-nav-toggle"
      );

      const navigation = this.header.querySelector(
        ".main-navigation"
      );

      if (!button || !navigation) return;

      button.setAttribute("aria-expanded", "true");

      button.setAttribute(
        "aria-label",
        "إغلاق قائمة التنقل"
      );

      navigation.classList.add("is-open");

      this.header.classList.add("menu-open");
    },

    toggleMenu() {
      if (!this.header) return;

      const button = this.header.querySelector(
        ".mobile-nav-toggle"
      );

      if (!button) return;

      const isOpen =
        button.getAttribute("aria-expanded") === "true";

      if (isOpen) {
        this.closeMenu();
      } else {
        this.openMenu();
      }
    },

    /* ---------- Responsive ---------- */

    handleResize() {
      if (window.innerWidth > 900) {
        this.closeMenu();
      }
    },

    /* ---------- Event Binding ---------- */

    bindEvents() {
      this.header = document.querySelector(
        ".site-header"
      );

      if (!this.header) {
        console.warn(
          "SYNTRA Navigation: Header not found."
        );

        return;
      }

      const button = this.header.querySelector(
        ".mobile-nav-toggle"
      );

      const navigation = this.header.querySelector(
        ".main-navigation"
      );

      if (!button || !navigation) return;

      this.addListener(
        button,
        "click",
        () => this.toggleMenu()
      );

      this.addListener(
        navigation,
        "click",
        event => {
          if (event.target.closest("a")) {
            this.closeMenu();
          }
        }
      );

      this.addListener(
        document,
        "keydown",
        event => {
          if (event.key === "Escape") {
            const isOpen =
              button.getAttribute("aria-expanded") === "true";

            if (isOpen) {
              this.closeMenu();
              button.focus();
            }
          }

          if (
            event.key === "Tab" &&
            button.getAttribute("aria-expanded") === "true" &&
            !this.header.contains(event.target)
          ) {
            this.closeMenu();
          }
        }
      );

      this.addListener(
        document,
        "click",
        event => {
          if (!this.header.contains(event.target)) {
            this.closeMenu();
          }
        }
      );

      this.addListener(
        window,
        "resize",
        () => this.handleResize()
      );

      this.mediaQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      );
    },

    /* ---------- Cleanup ---------- */

    destroy() {
      this.listeners.forEach(listener => {
        listener.target.removeEventListener(
          listener.event,
          listener.handler,
          listener.options
        );
      });

      this.listeners = [];

      this.closeMenu();

      this.header = null;
      this.initialized = false;
    },

    /* ---------- Initialization ---------- */

    init() {
      if (this.initialized) return;

      this.initialized = true;

      this.bindEvents();

      console.log(
        "SYNTRA: Advanced Navigation initialized."
      );
    }
  };

  window.SYNTRA_NAVIGATION = Navigation;

})();
