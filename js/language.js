
/* =========================================
   SYNTRA - Advanced Language Engine
   Version: 2.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE = window.SYNTRA_STORAGE;

  if (!STORAGE) {
    console.error(
      "SYNTRA Language: Storage is missing."
    );
    return;
  }

  const LANGUAGES = {
    ar: {
      name: "العربية",
      direction: "rtl"
    },

    en: {
      name: "English",
      direction: "ltr"
    }
  };

  const ATTRIBUTE_MAP = {
    "data-i18n-placeholder": "placeholder",
    "data-i18n-title": "title",
    "data-i18n-aria-label": "aria-label",
    "data-i18n-alt": "alt",
    "data-i18n-value": "value"
  };

  const LanguageEngine = {
    currentLanguage: "ar",
    initialized: false,

    dictionaries: {},
    listeners: [],

    /* ---------- Saved Language ---------- */

    getSavedLanguage() {
      const settings = STORAGE.getSettings();

      const defaultLanguage =
        window.SYNTRA_CONFIG?.settings?.defaultLanguage ||
        window.SYNTRA_CONFIG?.language ||
        "ar";

      const saved =
        settings?.language || defaultLanguage;

      return LANGUAGES[saved] ? saved : "ar";
    },

    /* ---------- Dictionary Registration ---------- */

    register(language, dictionary) {
      if (!LANGUAGES[language]) {
        console.warn(
          "SYNTRA Language: Unsupported language:",
          language
        );

        return false;
      }

      if (
        !dictionary ||
        typeof dictionary !== "object" ||
        Array.isArray(dictionary)
      ) {
        return false;
      }

      this.dictionaries[language] = dictionary;

      if (language === this.currentLanguage) {
        this.updateTranslatedElements();
      }

      return true;
    },

    /* ---------- Translation Lookup ---------- */

    translate(key, fallback = "") {
      if (typeof key !== "string" || !key.trim()) {
        return fallback;
      }

      const dictionary =
        this.dictionaries[this.currentLanguage] || {};

      const value = key
        .split(".")
        .reduce((object, part) => {
          if (
            object &&
            typeof object === "object"
          ) {
            return object[part];
          }

          return undefined;
        }, dictionary);

      if (
        typeof value === "string" ||
        typeof value === "number"
      ) {
        return String(value);
      }

      return fallback || key;
    },

    /* ---------- Apply Language ---------- */

    apply(language) {
      const selected = LANGUAGES[language];

      if (!selected) return false;

      this.currentLanguage = language;

      const root = document.documentElement;

      root.lang = language;
      root.dir = selected.direction;

      root.dataset.language = language;

      this.updateLanguageControls();
      this.updateTranslatedElements();

      return true;
    },

    /* ---------- Save Language ---------- */

    save(language) {
      if (!LANGUAGES[language]) return false;

      const settings = STORAGE.getSettings();

      return STORAGE.saveSettings({
        ...settings,
        language
      });
    },

    /* ---------- Change Language ---------- */

    setLanguage(language) {
      if (!LANGUAGES[language]) {
        return false;
      }

      if (language === this.currentLanguage) {
        this.updateLanguageControls();
        return true;
      }

      if (!this.save(language)) {
        console.error(
          "SYNTRA Language: Could not save language."
        );

        return false;
      }

      if (!this.apply(language)) {
        return false;
      }

      this.emitChange();

      return true;
    },

    /* ---------- Language Controls ---------- */

    updateLanguageControls() {
      document.querySelectorAll(
        "[data-language-select]"
      ).forEach(selector => {
        selector.value = this.currentLanguage;
      });
    },

    /* ---------- Text Translation ---------- */

    updateTranslatedElements(root = document) {
      root.querySelectorAll?.(
        "[data-i18n]"
      ).forEach(element => {
        const key = element.dataset.i18n;

        const translated = this.translate(key, "");

        if (translated !== "") {
          element.textContent = translated;
        }
      });

      this.updateTranslatedAttributes(root);
    },

    /* ---------- Attribute Translation ---------- */

    updateTranslatedAttributes(root = document) {
      Object.entries(ATTRIBUTE_MAP).forEach(
        ([dataAttribute, htmlAttribute]) => {
          root.querySelectorAll?.(
            `[${dataAttribute}]`
          ).forEach(element => {
            const key =
              element.getAttribute(dataAttribute);

            const translated =
              this.translate(key, "");

            if (translated !== "") {
              element.setAttribute(
                htmlAttribute,
                translated
              );
            }
          });
        }
      );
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
      const changeHandler = event => {
        const selector = event.target.closest(
          "[data-language-select]"
        );

        if (!selector) return;

        this.setLanguage(selector.value);
      };

      this.addListener(
        document,
        "change",
        changeHandler
      );
    },

    /* ---------- Language Change Event ---------- */

    emitChange() {
      window.dispatchEvent(
        new CustomEvent("syntra:languagechange", {
          detail: {
            language: this.currentLanguage,
            direction:
              LANGUAGES[this.currentLanguage].direction,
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

      const language = this.getSavedLanguage();

      this.apply(language);
      this.bindEvents();

      console.log(
        "SYNTRA: Advanced Language Engine initialized."
      );
    }
  };

  window.SYNTRA_LANGUAGE = LanguageEngine;

})();
