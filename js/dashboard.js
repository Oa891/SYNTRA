
/* =========================================
   SYNTRA - Advanced Dashboard Engine
   Version: 2.0.0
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
    listeners: [],

    /* ---------- Progress Data ---------- */

    getProgressData() {
      return STORAGE.getProgress();
    },

    /* ---------- Basic Calculations ---------- */

    calculatePercentage(total, completed) {
      const safeTotal = Math.max(0, Number(total) || 0);
      const safeCompleted = Math.max(
        0,
        Number(completed) || 0
      );

      if (safeTotal === 0) return 0;

      return Math.min(
        100,
        Math.round((safeCompleted / safeTotal) * 100)
      );
    },

    /* ---------- Field Information ---------- */

    getField(fieldId) {
      if (!fieldId || !Array.isArray(CONFIG.fields)) {
        return null;
      }

      return CONFIG.fields.find(
        field => field.id === fieldId
      ) || null;
    },

    getFieldName(fieldId) {
      const field = this.getField(fieldId);

      return field
        ? field.title || field.name
        : "غير محدد";
    },

    getFieldDetails(fieldId) {
      const field = this.getField(fieldId);

      if (!field) return null;

      return {
        id: field.id,
        name: field.name,
        title: field.title,
        englishName: field.englishName,
        abbreviation: field.abbreviation,
        icon: field.icon,
        color: field.color,
        url: field.url
      };
    },

    /* ---------- Field Progress ---------- */

    getAllFieldsProgress() {
      const fields = Array.isArray(CONFIG.fields)
        ? CONFIG.fields
        : [];

      const data = this.getProgressData();

      return fields.map(field => {
        const lessons = data.completedLessons.filter(
          lesson => lesson.fieldId === field.id
        );

        const totalLessons =
          Number(field.totalLessons) || 0;

        return {
          ...this.getFieldDetails(field.id),

          completedLessons: lessons.length,

          totalLessons,

          percentage: totalLessons > 0
            ? this.calculatePercentage(
                totalLessons,
                lessons.length
              )
            : 0,

          isCompleted: data.completedFields.includes(
            field.id
          ),

          hasStarted:
            lessons.length > 0 ||
            data.currentField === field.id
        };
      });
    },

    /* ---------- Overview ---------- */

    getOverview() {
      const data = this.getProgressData();

      const lessons = data.completedLessons;
      const units = data.completedUnits;
      const fields = data.completedFields;
      const assessments = data.assessments;
      const achievements = data.achievements;

      const totalFields = Array.isArray(CONFIG.fields)
        ? CONFIG.fields.length
        : 0;

      return {
        completedLessons: lessons.length,

        completedUnits: units.length,

        completedFields: fields.length,

        totalFields,

        fieldCompletion: this.calculatePercentage(
          totalFields,
          fields.length
        ),

        assessments: assessments.length,

        achievements: achievements.length,

        currentField: data.currentField,

        currentLesson: data.currentLesson,

        recentAssessments: assessments
          .slice()
          .reverse()
          .slice(0, 5)
      };
    },

    /* ---------- Current Learning ---------- */

    getCurrentLearning() {
      const data = this.getProgressData();

      const field = this.getField(data.currentField);

      const currentLesson = data.completedLessons.find(
        lesson => lesson.id === data.currentLesson
      );

      return {
        fieldId: data.currentField,

        fieldName: field
          ? field.title || field.name
          : "لم يتم اختيار مجال بعد",

        fieldColor: field
          ? field.color
          : null,

        fieldUrl: field
          ? field.url
          : null,

        lessonId: data.currentLesson,

        lessonCompleted: Boolean(currentLesson)
      };
    },

    /* ---------- Activity ---------- */

    getRecentActivity(limit = 10) {
      const data = this.getProgressData();

      const activities = [];

      data.completedLessons.forEach(lesson => {
        activities.push({
          type: "lesson",
          id: lesson.id,
          fieldId: lesson.fieldId,
          date: lesson.completedAt || null
        });
      });

      data.assessments.forEach(assessment => {
        activities.push({
          type: "assessment",
          id: assessment.id || null,
          title: assessment.title || "اختبار",
          score: assessment.score ?? null,
          date: assessment.savedAt || null
        });
      });

      data.achievements.forEach(achievement => {
        activities.push({
          type: "achievement",
          id: typeof achievement === "string"
            ? achievement
            : achievement.id || null,
          title: typeof achievement === "string"
            ? achievement
            : achievement.title || "إنجاز",
          date: typeof achievement === "object"
            ? achievement.date || null
            : null
        });
      });

      return activities
        .sort((a, b) => {
          const dateA = a.date
            ? new Date(a.date).getTime()
            : 0;

          const dateB = b.date
            ? new Date(b.date).getTime()
            : 0;

          return dateB - dateA;
        })
        .slice(0, Math.max(0, Number(limit) || 0));
    },

    /* ---------- Dashboard Data ---------- */

    getDashboardData() {
      return {
        overview: this.getOverview(),

        currentLearning: this.getCurrentLearning(),

        fields: this.getAllFieldsProgress(),

        activity: {
          recent: this.getRecentActivity(10),

          assessments: this.getProgressData()
            .assessments
            .slice()
            .reverse()
            .slice(0, 5),

          achievements: this.getProgressData()
            .achievements
            .slice()
            .reverse()
        },

        generatedAt: new Date().toISOString()
      };
    },

    /* ---------- Event Subscription ---------- */

    subscribe() {
      if (this.listeners.length > 0) return;

      const handleUpdate = () => {
        this.emitUpdate();
      };

      window.addEventListener(
        "syntra:progresschange",
        handleUpdate
      );

      window.addEventListener(
        "syntra:assessmentchange",
        handleUpdate
      );

      this.listeners.push({
        event: "syntra:progresschange",
        handler: handleUpdate
      });

      this.listeners.push({
        event: "syntra:assessmentchange",
        handler: handleUpdate
      });
    },

    unsubscribe() {
      this.listeners.forEach(listener => {
        window.removeEventListener(
          listener.event,
          listener.handler
        );
      });

      this.listeners = [];
    },

    /* ---------- Update Event ---------- */

    emitUpdate() {
      window.dispatchEvent(
        new CustomEvent("syntra:dashboardupdate", {
          detail: this.getDashboardData()
        })
      );
    },

    /* ---------- Initialization ---------- */

    init() {
      if (this.initialized) return;

      this.initialized = true;

      this.subscribe();

      console.log(
        "SYNTRA: Advanced Dashboard initialized."
      );
    },

    destroy() {
      this.unsubscribe();
      this.initialized = false;
    }
  };

  window.SYNTRA_DASHBOARD = DashboardEngine;

})();
