
/* =========================================
   SYNTRA - Dashboard Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE = window.SYNTRA_STORAGE;
  const PROGRESS = window.SYNTRA_PROGRESS;
  const CONFIG = window.SYNTRA_CONFIG;

  if (!STORAGE || !PROGRESS || !CONFIG) {
    console.error(
      "SYNTRA Dashboard: Required modules are missing."
    );
    return;
  }

  const DashboardEngine = {
    initialized: false,

    getProgressData() {
      return STORAGE.getProgress() || {};
    },

    getOverview() {
      const data = this.getProgressData();

      const lessons = Array.isArray(data.completedLessons)
        ? data.completedLessons
        : [];

      const units = Array.isArray(data.completedUnits)
        ? data.completedUnits
        : [];

      const fields = Array.isArray(data.completedFields)
        ? data.completedFields
        : [];

      const assessments = Array.isArray(data.assessments)
        ? data.assessments
        : [];

      const achievements = Array.isArray(data.achievements)
        ? data.achievements
        : [];

      const totalFields = Array.isArray(CONFIG.fields)
        ? CONFIG.fields.length
        : 0;

      return {
        completedLessons: lessons.length,
        completedUnits: units.length,
        completedFields: fields.length,
        totalFields,

        assessments: assessments.length,
        achievements: achievements.length,

        fieldProgress: this.calculateFieldCompletion(
          totalFields,
          fields.length
        ),

        currentField: data.currentField || null,
        currentLesson: data.currentLesson || null,

        recentAssessments: assessments.slice(-5).reverse()
      };
    },

    calculateFieldCompletion(total, completed) {
      if (!total) return 0;

      return Math.min(
        100,
        Math.round((completed / total) * 100)
      );
    },

    getFieldName(fieldId) {
      const field = CONFIG.fields.find(
        item => item.id === fieldId
      );

      return field ? field.title : "غير محدد";
    },

    getDashboardData() {
      const overview = this.getOverview();

      return {
        overview,

        currentLearning: {
          fieldId: overview.currentField,
          fieldName: overview.currentField
            ? this.getFieldName(overview.currentField)
            : "لم يتم اختيار مجال بعد",

          lessonId: overview.currentLesson
        },

        activity: {
          assessments: overview.recentAssessments,
          achievements: overview.achievements
        }
      };
    },

    subscribe() {
      window.addEventListener(
        "syntra:progresschange",
        () => {
          this.emitUpdate();
        }
      );

      window.addEventListener(
        "syntra:assessmentchange",
        () => {
          this.emitUpdate();
        }
      );
    },

    emitUpdate() {
      window.dispatchEvent(
        new CustomEvent("syntra:dashboardupdate", {
          detail: this.getDashboardData()
        })
      );
    },

    init() {
      if (this.initialized) return;

      this.initialized = true;
      this.subscribe();

      console.log(
        "SYNTRA: Dashboard engine initialized."
      );
    }
  };

  window.SYNTRA_DASHBOARD = DashboardEngine;

})();
