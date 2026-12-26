
/* =========================================
   SYNTRA - Advanced Theme Engine
   Version: 2.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE = window.SYNTRA_STORAGE;

  if (!STORAGE) {
    console.error(
      "SYNTRA Theme: Storage is missing."
    );
    return;
  }

  const THEMES = ["dark", "light"];

  const ThemeEngine = {
    currentTheme: "dark",
    initialized: false,
    listeners: [],

    /* ---------- Get Saved Theme ---------- */

    getSavedTheme() {
      const settings = STORAGE.getSettings();

      const defaultTheme =
        window.SYNTRA_CONFIG?.settings?.defaultTheme ||
        "dark";

      const savedTheme =
        settings?.theme || defaultTheme;

      return THEMES.includes(savedTheme)
        ? savedTheme
        : "dark";
    },

    /* ---------- Save Theme ---------- */

    saveTheme(theme) {
      if (!THEMES.includes(theme)) return false;

      const settings = STORAGE.getSettings();

      return STORAGE.saveSettings({
        ...settings,
        theme
      });
    },

    /* ---------- Apply Theme ---------- */

    apply(theme) {
      if (!THEMES.includes(theme)) {
        console.warn(
          "SYNTRA Theme: Unsupported theme:",
          theme
        );

        return false;
      }

      this.currentTheme = theme;

      const root = document.documentElement;

      root.dataset.theme = theme;

      root.style.colorScheme =
        theme === "dark" ? "dark" : "light";

      this.updateThemeControls();

      return true;
    },

    /* ---------- Change Theme ---------- */

    setTheme(theme) {
      if (!THEMES.includes(theme)) {
        return false;
      }

      if (theme === this.currentTheme) {
        this.updateThemeControls();
        return true;
      }

      if (!this.saveTheme(theme)) {
        console.error(
          "SYNTRA Theme: Could not save theme."
        );

        return false;
      }

      if (!this.apply(theme)) {
        return false;
      }

      this.emitChange();

      return true;
    },

    /* ---------- Toggle ---------- */

    toggle() {
      const nextTheme =
        this.currentTheme === "dark"
          ? "light"
          : "dark";

      return this.setTheme(nextTheme);
    },

    /* ---------- Controls ---------- */

    updateThemeControls() {
      const buttons = document.querySelectorAll(
        "[data-theme-toggle]"
      );

      buttons.forEach(button => {
        button.setAttribute(
          "aria-label",
          this.currentTheme === "dark"
            ? "التبديل إلى الوضع النهاري"
            : "التبديل إلى الوضع الليلي"
        );

        button.setAttribute(
          "aria-pressed",
          String(this.currentTheme === "light")
        );
      });

      const selectors = document.querySelectorAll(
        "[data-theme-select]"
      );

      selectors.forEach(selector => {
        selector.value = this.currentTheme;
      });
    },

    /* ---------- Event Helpers ---------- */

    addListener(target, event, handler) {
      target.addEventListener(event, handler);

      this.listeners.push({
        target,
        event,
        handler
      });
    },

    /* ---------- Bind Events ---------- */

    bindEvents() {
      const clickHandler = event => {
        const button = event.target.closest(
          "[data-theme-toggle]"
        );

        if (!button) return;

        event.preventDefault();

        this.toggle();
      };

      const changeHandler = event => {
        const selector = event.target.closest(
          "[data-theme-select]"
        );

        if (!selector) return;

        this.setTheme(selector.value);
      };

      this.addListener(
        document,
        "click",
        clickHandler
      );

      this.addListener(
        document,
        "change",
        changeHandler
      );
    },

    /* ---------- Change Event ---------- */

    emitChange() {
      window.dispatchEvent(
        new CustomEvent("syntra:themechange", {
          detail: {
            theme: this.currentTheme,
            timestamp: Date.now()
          }
        })
      );
    },

    /* ---------- Cleanup ---------- */

    destroy() {
      this.listeners.forEach(listener => {
        listener.target.removeEventListener(
          listener.event,
          listener.handler
        );
      });

      this.listeners = [];
      this.initialized = false;
    },

    /* ---------- Initialization ---------- */

    init() {
      if (this.initialized) return;

      this.initialized = true;

      const savedTheme = this.getSavedTheme();

      this.apply(savedTheme);
      this.bindEvents();

      console.log(
        "SYNTRA: Advanced Theme Engine initialized."
      );
    }
  };

  window.SYNTRA_THEME = ThemeEngine;

})();
