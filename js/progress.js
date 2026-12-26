
/* =========================================
   SYNTRA - Learning Progress Engine
   Version: 2.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE = window.SYNTRA_STORAGE;

  if (!STORAGE) {
    console.error("SYNTRA Progress: Storage is missing.");
    return;
  }

  const ProgressEngine = {
    initialized: false,

    /* ---------- Data ---------- */

    getData() {
      return STORAGE.getProgress();
    },

    getStats() {
      const data = this.getData();

      return {
        completedLessons: data.completedLessons.length,
        completedUnits: data.completedUnits.length,
        completedFields: data.completedFields.length,
        assessments: data.assessments.length,
        achievements: data.achievements.length
      };
    },

    /* ---------- Calculations ---------- */

    calculateProgress(total, completed) {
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

    getFieldProgress(fieldId, totalLessons) {
      if (typeof fieldId !== "string" || !fieldId) {
        return {
          completed: 0,
          total: Math.max(0, Number(totalLessons) || 0),
          percentage: 0
        };
      }

      const data = this.getData();

      const completed = data.completedLessons.filter(
        lesson => lesson.fieldId === fieldId
      ).length;

      const total = Math.max(
        0,
        Number(totalLessons) || 0
      );

      return {
        completed,
        total,
        percentage: this.calculateProgress(
          total,
          completed
        )
      };
    },

    getOverallProgress(totalLessons) {
      const data = this.getData();

      return this.calculateProgress(
        totalLessons,
        data.completedLessons.length
      );
    },

    /* ---------- Lesson Completion ---------- */

    completeLesson(lessonId, fieldId = null) {
      if (
        typeof lessonId !== "string" ||
        !lessonId.trim()
      ) {
        return false;
      }

      const data = this.getData();

      const existing = data.completedLessons.find(
        lesson => lesson.id === lessonId
      );

      if (existing) {
        if (!existing.fieldId && fieldId) {
          const updatedLessons = data.completedLessons.map(
            lesson =>
              lesson.id === lessonId
                ? { ...lesson, fieldId }
                : lesson
          );

          const saved = STORAGE.saveProgress({
            ...data,
            completedLessons: updatedLessons
          });

          if (saved) {
            this.emitUpdate("lesson", {
              id: lessonId,
              fieldId,
              migrated: true
            });
          }

          return saved;
        }

        return false;
      }

      const saved = STORAGE.completeLesson(
        lessonId,
        fieldId
      );

      if (!saved) return false;

      this.emitUpdate("lesson", {
        id: lessonId,
        fieldId
      });

      return true;
    },

    /* ---------- Unit Completion ---------- */

    completeUnit(unitId) {
      if (
        typeof unitId !== "string" ||
        !unitId.trim()
      ) {
        return false;
      }

      const data = this.getData();

      if (data.completedUnits.includes(unitId)) {
        return false;
      }

      const saved = STORAGE.saveProgress({
        ...data,
        completedUnits: [
          ...data.completedUnits,
          unitId
        ]
      });

      if (!saved) return false;

      this.emitUpdate("unit", unitId);

      return true;
    },

    /* ---------- Field Completion ---------- */

    completeField(fieldId) {
      if (
        typeof fieldId !== "string" ||
        !fieldId.trim()
      ) {
        return false;
      }

      const data = this.getData();

      if (data.completedFields.includes(fieldId)) {
        return false;
      }

      const saved = STORAGE.saveProgress({
        ...data,
        completedFields: [
          ...data.completedFields,
          fieldId
        ]
      });

      if (!saved) return false;

      this.emitUpdate("field", fieldId);

      return true;
    },

    /* ---------- Current Learning Position ---------- */

    setCurrentPosition(fieldId, lessonId) {
      const data = this.getData();

      const normalizedField =
        typeof fieldId === "string" && fieldId.trim()
          ? fieldId
          : null;

      const normalizedLesson =
        typeof lessonId === "string" && lessonId.trim()
          ? lessonId
          : null;

      const saved = STORAGE.saveProgress({
        ...data,
        currentField: normalizedField,
        currentLesson: normalizedLesson
      });

      if (!saved) return false;

      this.emitUpdate("position", {
        fieldId: normalizedField,
        lessonId: normalizedLesson
      });

      return true;
    },

    /* ---------- Assessment ---------- */

    saveAssessment(assessment) {
      if (
        !assessment ||
        typeof assessment !== "object" ||
        Array.isArray(assessment)
      ) {
        return false;
      }

      const saved = STORAGE.saveAssessment(assessment);

      if (!saved) return false;

      this.emitUpdate("assessment", assessment);

      return true;
    },

    /* ---------- Achievements ---------- */

    addAchievement(achievement) {
      if (
        !achievement ||
        (
          typeof achievement !== "string" &&
          (
            typeof achievement !== "object" ||
            achievement === null ||
            Array.isArray(achievement)
          )
        )
      ) {
        return false;
      }

      const data = this.getData();

      const achievementId =
        typeof achievement === "string"
          ? achievement
          : achievement.id;

      if (
        achievementId &&
        data.achievements.some(item =>
          typeof item === "string"
            ? item === achievementId
            : item.id === achievementId
        )
      ) {
        return false;
      }

      const saved = STORAGE.saveProgress({
        ...data,
        achievements: [
          ...data.achievements,
          achievement
        ]
      });

      if (!saved) return false;

      this.emitUpdate("achievement", achievement);

      return true;
    },

    /* ---------- Update Events ---------- */

    emitUpdate(type, item) {
      window.dispatchEvent(
        new CustomEvent("syntra:progresschange", {
          detail: {
            type,
            item,
            stats: this.getStats(),
            timestamp: Date.now()
          }
        })
      );
    },

    /* ---------- Initialization ---------- */

    init() {
      if (this.initialized) return;

      this.initialized = true;

      console.log(
        "SYNTRA: Progress engine initialized."
      );
    }
  };

  window.SYNTRA_PROGRESS = ProgressEngine;

})();
