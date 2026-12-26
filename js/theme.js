
/* =========================================
   SYNTRA - Theme Management Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE = window.SYNTRA_STORAGE;

  if (!STORAGE) {
    console.error("SYNTRA Theme: Storage is missing.");
    return;
  }

  const THEMES = ["dark", "light"];

  const ThemeEngine = {
    currentTheme: "dark",
    initialized: false,

    getSavedTheme() {
      const settings = STORAGE.getSettings() || {};

      const savedTheme =
        settings.theme ||
        window.SYNTRA_CONFIG?.settings?.defaultTheme ||
        "dark";

      return THEMES.includes(savedTheme)
        ? savedTheme
        : "dark";
    },

    saveTheme(theme) {
      const settings = STORAGE.getSettings() || {};

      STORAGE.saveSettings({
        ...settings,
        theme
      });
    },

    apply(theme) {
      if (!THEMES.includes(theme)) {
        console.warn(
          "SYNTRA Theme: Unsupported theme:",
          theme
        );

        return false;
      }

      this.currentTheme = theme;

      document.documentElement.dataset.theme = theme;

      document.documentElement.style.colorScheme =
        theme === "dark" ? "dark" : "light";

      this.updateThemeControls();

      return true;
    },

    setTheme(theme) {
      if (!this.apply(theme)) return false;

      this.saveTheme(theme);

      window.dispatchEvent(
        new CustomEvent("syntra:themechange", {
          detail: {
            theme
          }
        })
      );

      return true;
    },

    toggle() {
      const nextTheme =
        this.currentTheme === "dark"
          ? "light"
          : "dark";

      return this.setTheme(nextTheme);
    },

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

    bindEvents() {
      document.addEventListener("click", event => {
        const button = event.target.closest(
          "[data-theme-toggle]"
        );

        if (!button) return;

        this.toggle();
      });

      document.addEventListener("change", event => {
        const selector = event.target.closest(
          "[data-theme-select]"
        );

        if (!selector) return;

        this.setTheme(selector.value);
      });
    },

    init() {
      if (this.initialized) return;

      this.initialized = true;

      const savedTheme = this.getSavedTheme();

      this.apply(savedTheme);
      this.bindEvents();

      console.log(
        "SYNTRA: Theme engine initialized."
      );
    }
  };

  window.SYNTRA_THEME = ThemeEngine;

})();
