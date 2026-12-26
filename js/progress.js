
/* =========================================
   SYNTRA - Learning Progress Engine
   Version: 1.0.0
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

    getData() {
      return STORAGE.getProgress() || {
        completedLessons: [],
        completedUnits: [],
        completedFields: [],
        currentField: null,
        currentLesson: null,
        assessments: [],
        achievements: []
      };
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
      const data = this.getData();

      const completed = data.completedLessons.filter(
        lesson => {
          return (
            typeof lesson === "object" &&
            lesson.fieldId === fieldId
          );
        }
      ).length;

      return {
        completed,
        total: totalLessons,
        percentage: this.calculateProgress(
          totalLessons,
          completed
        )
      };
    },

    completeLesson(lessonId, fieldId = null) {
      if (!lessonId) return false;

      const data = this.getData();

      const alreadyCompleted = data.completedLessons.some(
        lesson => {
          return typeof lesson === "object"
            ? lesson.id === lessonId
            : lesson === lessonId;
        }
      );

      if (alreadyCompleted) return false;

      STORAGE.completeLesson(lessonId);

      if (fieldId) {
        const updated = this.getData();

        const lessons = updated.completedLessons.map(
          lesson => {
            if (lesson === lessonId) {
              return {
                id: lessonId,
                fieldId
              };
            }

            return lesson;
          }
        );

        STORAGE.saveProgress({
          ...updated,
          completedLessons: lessons
        });
      }

      this.emitUpdate("lesson", lessonId);

      return true;
    },

    completeUnit(unitId) {
      if (!unitId) return false;

      const data = this.getData();

      if (data.completedUnits.includes(unitId)) {
        return false;
      }

      STORAGE.saveProgress({
        ...data,
        completedUnits: [
          ...data.completedUnits,
          unitId
        ]
      });

      this.emitUpdate("unit", unitId);

      return true;
    },

    completeField(fieldId) {
      if (!fieldId) return false;

      const data = this.getData();

      if (data.completedFields.includes(fieldId)) {
        return false;
      }

      STORAGE.saveProgress({
        ...data,
        completedFields: [
          ...data.completedFields,
          fieldId
        ]
      });

      this.emitUpdate("field", fieldId);

      return true;
    },

    setCurrentPosition(fieldId, lessonId) {
      const data = this.getData();

      STORAGE.saveProgress({
        ...data,
        currentField: fieldId || null,
        currentLesson: lessonId || null
      });

      this.emitUpdate("position", {
        fieldId,
        lessonId
      });
    },

    emitUpdate(type, item) {
      window.dispatchEvent(
        new CustomEvent("syntra:progresschange", {
          detail: {
            type,
            item,
            stats: this.getStats()
          }
        })
      );
    },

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
