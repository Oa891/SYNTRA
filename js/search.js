
/* =========================================
   SYNTRA - Global Search Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const CONFIG = window.SYNTRA_CONFIG;

  if (!CONFIG) {
    console.error("SYNTRA Search: Configuration is missing.");
    return;
  }

  const SearchEngine = {
    initialized: false,
    index: [],

    normalize(value) {
      return String(value || "")
        .toLowerCase()
        .normalize("NFKC")
        .replace(/[أإآ]/g, "ا")
        .replace(/ى/g, "ي")
        .replace(/[ًٌٍَُِّْـ]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    },

    addItem(item) {
      if (!item || !item.title || !item.url) {
        return false;
      }

      this.index.push({
        title: item.title,
        description: item.description || "",
        category: item.category || "عام",
        url: item.url,
        keywords: Array.isArray(item.keywords)
          ? item.keywords
          : []
      });

      return true;
    },

    buildIndex() {
      this.index = [];

      (CONFIG.fields || []).forEach(field => {
        this.addItem({
          title: field.title,
          description: field.description || "",
          category: "مجال تقني",
          url: field.url,
          keywords: [
            field.id,
            field.title,
            field.englishName || ""
          ]
        });
      });

      (CONFIG.navigation || []).forEach(page => {
        this.addItem({
          title: page.title,
          description: page.description || "",
          category: "صفحة",
          url: page.url,
          keywords: [page.id]
        });
      });
    },

    search(query, limit = 10) {
      const term = this.normalize(query);

      if (!term) return [];

      const words = term.split(" ");

      return this.index
        .map(item => {
          const title = this.normalize(item.title);
          const description = this.normalize(
            item.description
          );

          const keywords = this.normalize(
            item.keywords.join(" ")
          );

          const searchable = [
            title,
            description,
            keywords
          ].join(" ");

          let score = 0;

          if (title === term) score += 100;
          if (title.startsWith(term)) score += 50;
          if (title.includes(term)) score += 30;
          if (keywords.includes(term)) score += 20;
          if (description.includes(term)) score += 10;

          words.forEach(word => {
            if (searchable.includes(word)) {
              score += 5;
            }
          });

          return {
            ...item,
            score
          };
        })
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, Math.max(1, limit));
    },

    renderResults(container, results) {
      if (!container) return;

      container.replaceChildren();

      if (!results.length) {
        const empty = document.createElement("p");
        empty.className = "search-empty";
        empty.textContent = "لا توجد نتائج مطابقة.";

        container.appendChild(empty);
        return;
      }

      results.forEach(result => {
        const link = document.createElement("a");

        link.className = "search-result";
        link.href = result.url;

        const title = document.createElement("strong");
        title.textContent = result.title;

        const description = document.createElement("span");
        description.textContent = result.description;

        const category = document.createElement("small");
        category.textContent = result.category;

        link.append(title, description, category);
        container.appendChild(link);
      });
    },

    bindEvents() {
      document.addEventListener("input", event => {
        const input = event.target.closest(
          "[data-syntra-search]"
        );

        if (!input) return;

        const targetId = input.dataset.searchTarget;
        const container = targetId
          ? document.getElementById(targetId)
          : input.parentElement.querySelector(
              "[data-search-results]"
            );

        const results = this.search(input.value);

        this.renderResults(container, results);
      });
    },

    init() {
      if (this.initialized) return;

      this.initialized = true;

      this.buildIndex();
      this.bindEvents();

      console.log(
        "SYNTRA: Search engine initialized."
      );
    }
  };

  window.SYNTRA_SEARCH = SearchEngine;

})();
