
/* =========================================
   SYNTRA - Advanced Accessibility Engine
   Version: 2.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE_KEY = "syntra_accessibility";

  const LIMITS = {
    minFontScale: 0.85,
    maxFontScale: 1.5,
    fontStep: 0.1
  };

  const DEFAULTS = {
    fontScale: 1,
    reducedMotion: false,
    highContrast: false,
    readableFont: false
  };

  const AccessibilityEngine = {
    initialized: false,
    settings: { ...DEFAULTS },
    listeners: [],

    /* ---------- Validation ---------- */

    normalizeSettings(saved = {}) {
      const fontScale = Number(saved.fontScale);

      return {
        fontScale: Number.isFinite(fontScale)
          ? this.clamp(
              fontScale,
              LIMITS.minFontScale,
              LIMITS.maxFontScale
            )
          : DEFAULTS.fontScale,

        reducedMotion:
          typeof saved.reducedMotion === "boolean"
            ? saved.reducedMotion
            : DEFAULTS.reducedMotion,

        highContrast:
          typeof saved.highContrast === "boolean"
            ? saved.highContrast
            : DEFAULTS.highContrast,

        readableFont:
          typeof saved.readableFont === "boolean"
            ? saved.readableFont
            : DEFAULTS.readableFont
      };
    },

    clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    },

    /* ---------- Load ---------- */

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const saved = raw ? JSON.parse(raw) : {};

        this.settings = this.normalizeSettings(
          saved && typeof saved === "object"
            ? saved
            : {}
        );
      } catch (error) {
        console.error(
          "SYNTRA Accessibility: Load failed.",
          error
        );

        this.settings = { ...DEFAULTS };
      }

      return { ...this.settings };
    },

    /* ---------- Save ---------- */

    save() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(this.settings)
        );

        return true;
      } catch (error) {
        console.error(
          "SYNTRA Accessibility: Save failed.",
          error
        );

        return false;
      }
    },

    /* ---------- Apply Settings ---------- */

    apply() {
      const root = document.documentElement;

      root.style.setProperty(
        "--accessibility-font-scale",
        String(this.settings.fontScale)
      );

      root.dataset.reducedMotion = String(
        this.settings.reducedMotion
      );

      root.dataset.highContrast = String(
        this.settings.highContrast
      );

      root.dataset.readableFont = String(
        this.settings.readableFont
      );

      this.updateControls();
    },

    /* ---------- Update Helper ---------- */

    update() {
      this.settings = this.normalizeSettings(
        this.settings
      );

      this.apply();
      this.save();
      this.emitUpdate();

      return { ...this.settings };
    },

    /* ---------- Font Scale ---------- */

    setFontScale(value) {
      const number = Number(value);

      if (!Number.isFinite(number)) {
        return false;
      }

      this.settings.fontScale = this.clamp(
        number,
        LIMITS.minFontScale,
        LIMITS.maxFontScale
      );

      this.settings.fontScale = Number(
        this.settings.fontScale.toFixed(2)
      );

      this.update();

      return true;
    },

    increaseFont() {
      return this.setFontScale(
        this.settings.fontScale + LIMITS.fontStep
      );
    },

    decreaseFont() {
      return this.setFontScale(
        this.settings.fontScale - LIMITS.fontStep
      );
    },

    /* ---------- Reduced Motion ---------- */

    toggleReducedMotion(force) {
      this.settings.reducedMotion =
        typeof force === "boolean"
          ? force
          : !this.settings.reducedMotion;

      this.update();

      return this.settings.reducedMotion;
    },

    /* ---------- High Contrast ---------- */

    toggleHighContrast(force) {
      this.settings.highContrast =
        typeof force === "boolean"
          ? force
          : !this.settings.highContrast;

      this.update();

      return this.settings.highContrast;
    },

    /* ---------- Readable Font ---------- */

    toggleReadableFont(force) {
      this.settings.readableFont =
        typeof force === "boolean"
          ? force
          : !this.settings.readableFont;

      this.update();

      return this.settings.readableFont;
    },

    /* ---------- Reset ---------- */

    reset() {
      this.settings = { ...DEFAULTS };

      this.update();

      return true;
    },

    /* ---------- Update Controls ---------- */

    updateControls() {
      document.querySelectorAll(
        "[data-accessibility-action]"
      ).forEach(control => {
        const action =
          control.dataset.accessibilityAction;

        if (action === "increase-font") {
          control.disabled =
            this.settings.fontScale >=
            LIMITS.maxFontScale;
        }

        if (action === "decrease-font") {
          control.disabled =
            this.settings.fontScale <=
            LIMITS.minFontScale;
        }
      });

      document.querySelectorAll(
        "[data-accessibility-toggle]"
      ).forEach(control => {
        const setting =
          control.dataset.accessibilityToggle;

        if (
          Object.prototype.hasOwnProperty.call(
            this.settings,
            setting
          )
        ) {
          control.checked = this.settings[setting];
        }
      });

      document.querySelectorAll(
        "[data-accessibility-font-scale]"
      ).forEach(control => {
        control.value = String(
          this.settings.fontScale
        );
      });

      document.querySelectorAll(
        "[data-accessibility-font-value]"
      ).forEach(element => {
        element.textContent =
          `${Math.round(
            this.settings.fontScale * 100
          )}%`;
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
        const control = event.target.closest?.(
          "[data-accessibility-action]"
        );

        if (!control) return;

        const action =
          control.dataset.accessibilityAction;

        if (
          action === "increase-font" &&
          !control.disabled
        ) {
          this.increaseFont();
        }

        if (
          action === "decrease-font" &&
          !control.disabled
        ) {
          this.decreaseFont();
        }

        if (action === "reset") {
          this.reset();
        }
      };

      const changeHandler = event => {
        const control = event.target;

        if (!control) return;

        if (
          control.matches?.(
            "[data-accessibility-toggle]"
          )
        ) {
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
        }

        if (
          control.matches?.(
            "[data-accessibility-font-scale]"
          )
        ) {
          this.setFontScale(control.value);
        }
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

    /* ---------- Emit Update ---------- */

    emitUpdate() {
      window.dispatchEvent(
        new CustomEvent(
          "syntra:accessibilitychange",
          {
            detail: {
              ...this.settings,
              timestamp: Date.now()
            }
          }
        )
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

      this.load();
      this.apply();
      this.bindEvents();

      this.initialized = true;

      console.log(
        "SYNTRA: Advanced Accessibility Engine initialized."
      );
    }
  };

  window.SYNTRA_ACCESSIBILITY = AccessibilityEngine;

})();
