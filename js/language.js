
/* =========================================
   SYNTRA - Language Management Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE = window.SYNTRA_STORAGE;

  if (!STORAGE) {
    console.error("SYNTRA Language: Storage is missing.");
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

  const LanguageEngine = {
    currentLanguage: "ar",
    initialized: false,
    dictionaries: {},

    getSavedLanguage() {
      const settings = STORAGE.getSettings() || {};

      const saved =
        settings.language ||
        window.SYNTRA_CONFIG?.language ||
        "ar";

      return LANGUAGES[saved] ? saved : "ar";
    },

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

      return true;
    },

    translate(key, fallback = "") {
      const dictionary =
        this.dictionaries[this.currentLanguage] || {};

      const value = key
        .split(".")
        .reduce((object, part) => {
          return object?.[part];
        }, dictionary);

      return value ?? fallback ?? key;
    },

    apply(language) {
      const selected = LANGUAGES[language];

      if (!selected) return false;

      this.currentLanguage = language;

      document.documentElement.lang = language;
      document.documentElement.dir = selected.direction;

      document.documentElement.dataset.language = language;

      this.updateLanguageControls();

      this.updateTranslatedElements();

      return true;
    },

    save(language) {
      const settings = STORAGE.getSettings() || {};

      STORAGE.saveSettings({
        ...settings,
        language
      });
    },

    setLanguage(language) {
      if (!this.apply(language)) return false;

      this.save(language);

      window.dispatchEvent(
        new CustomEvent("syntra:languagechange", {
          detail: {
            language,
            direction: LANGUAGES[language].direction
          }
        })
      );

      return true;
    },

    updateLanguageControls() {
      document.querySelectorAll(
        "[data-language-select]"
      ).forEach(selector => {
        selector.value = this.currentLanguage;
      });
    },

    updateTranslatedElements() {
      document.querySelectorAll(
        "[data-i18n]"
      ).forEach(element => {
        const key = element.dataset.i18n;

        const translated = this.translate(key, null);

        if (translated !== null) {
          element.textContent = translated;
        }
      });
    },

    bindEvents() {
      document.addEventListener("change", event => {
        const selector = event.target.closest(
          "[data-language-select]"
        );

        if (!selector) return;

        this.setLanguage(selector.value);
      });
    },

    init() {
      if (this.initialized) return;

      this.initialized = true;

      const language = this.getSavedLanguage();

      this.apply(language);
      this.bindEvents();

      console.log(
        "SYNTRA: Language engine initialized."
      );
    }
  };

  window.SYNTRA_LANGUAGE = LanguageEngine;

})();
