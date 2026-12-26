
/* =========================================
   SYNTRA - Accessibility Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE_KEY = "syntra_accessibility";

  const DEFAULTS = {
    fontScale: 1,
    reducedMotion: false,
    highContrast: false,
    readableFont: false
  };

  const AccessibilityEngine = {
    initialized: false,
    settings: { ...DEFAULTS },

    load() {
      try {
        const saved = JSON.parse(
          localStorage.getItem(STORAGE_KEY) || "{}"
        );

        this.settings = {
          ...DEFAULTS,
          ...saved
        };
      } catch (error) {
        this.settings = { ...DEFAULTS };
      }
    },

    save() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(this.settings)
        );
      } catch (error) {
        console.error(
          "SYNTRA Accessibility: Save failed.",
          error
        );
      }
    },

    apply() {
      const root = document.documentElement;

      root.style.setProperty(
        "--accessibility-font-scale",
        this.settings.fontScale
      );

      root.dataset.reducedMotion =
        String(this.settings.reducedMotion);

      root.dataset.highContrast =
        String(this.settings.highContrast);

      root.dataset.readableFont =
        String(this.settings.readableFont);

      this.updateControls();
    },

    setFontScale(value) {
      const scale = Math.min(
        1.5,
        Math.max(0.85, Number(value) || 1)
      );

      this.settings.fontScale = scale;

      this.apply();
      this.save();
      this.emitUpdate();
    },

    increaseFont() {
      this.setFontScale(
        this.settings.fontScale + 0.1
      );
    },

    decreaseFont() {
      this.setFontScale(
        this.settings.fontScale - 0.1
      );
    },

    toggleReducedMotion(force) {
      this.settings.reducedMotion =
        typeof force === "boolean"
          ? force
          : !this.settings.reducedMotion;

      this.apply();
      this.save();
      this.emitUpdate();
    },

    toggleHighContrast(force) {
      this.settings.highContrast =
        typeof force === "boolean"
          ? force
          : !this.settings.highContrast;

      this.apply();
      this.save();
      this.emitUpdate();
    },

    toggleReadableFont(force) {
      this.settings.readableFont =
        typeof force === "boolean"
          ? force
          : !this.settings.readableFont;

      this.apply();
      this.save();
      this.emitUpdate();
    },

    reset() {
      this.settings = { ...DEFAULTS };

      this.apply();
      this.save();
      this.emitUpdate();
    },

    updateControls() {
      document.querySelectorAll(
        "[data-accessibility-action]"
      ).forEach(control => {
        const action =
          control.dataset.accessibilityAction;

        if (action === "increase-font") {
          control.disabled =
            this.settings.fontScale >= 1.5;
        }

        if (action === "decrease-font") {
          control.disabled =
            this.settings.fontScale <= 0.85;
        }
      });

      document.querySelectorAll(
        "[data-accessibility-toggle]"
      ).forEach(control => {
        const setting =
          control.dataset.accessibilityToggle;

        if (setting in this.settings) {
          control.checked = this.settings[setting];
        }
      });
    },

    bindEvents() {
      document.addEventListener("click", event => {
        const control = event.target.closest(
          "[data-accessibility-action]"
        );

        if (!control) return;

        const action =
          control.dataset.accessibilityAction;

        if (action === "increase-font") {
          this.increaseFont();
        }

        if (action === "decrease-font") {
          this.decreaseFont();
        }

        if (action === "reset") {
          this.reset();
        }
      });

      document.addEventListener("change", event => {
        const control = event.target.closest(
          "[data-accessibility-toggle]"
        );

        if (!control) return;

        const setting =
          control.dataset.accessibilityToggle;

        const actions = {
          reducedMotion: () =>
            this.toggleReducedMotion(control.checked),

          highContrast: () =>
            this.toggleHighContrast(control.checked),

          readableFont: () =>
            this.toggleReadableFont(control.checked)
        };

        if (actions[setting]) {
          actions[setting]();
        }
      });
    },

    emitUpdate() {
      window.dispatchEvent(
        new CustomEvent("syntra:accessibilitychange", {
          detail: { ...this.settings }
        })
      );
    },

    init() {
      if (this.initialized) return;

      this.initialized = true;

      this.load();
      this.apply();
      this.bindEvents();

      console.log(
        "SYNTRA: Accessibility engine initialized."
      );
    }
  };

  window.SYNTRA_ACCESSIBILITY = AccessibilityEngine;

})();
