
/* =========================================
   SYNTRA - Local Storage Manager
   Version: 2.0.0
   ========================================= */

window.SYNTRA_STORAGE = (() => {
  "use strict";

  const PREFIX = "syntra_";

  /* ---------- Default Settings ---------- */

  const DEFAULT_SETTINGS = {
    theme: "dark",
    language: "ar",
    audioEnabled: false,
    soundEffectsEnabled: false,
    volume: 0.35,
    soundscape: "calm"
  };

  /* ---------- Default Progress ---------- */

  const DEFAULT_PROGRESS = {
    completedLessons: [],
    completedUnits: [],
    completedFields: [],
    currentField: null,
    currentLesson: null,
    assessments: [],
    achievements: []
  };

  /* ---------- Storage Helpers ---------- */

  function read(key, fallback = null) {
    try {
      const value = localStorage.getItem(PREFIX + key);

      if (value === null) {
        return fallback;
      }

      return JSON.parse(value);

    } catch (error) {
      console.error(
        "SYNTRA Storage: Read failed.",
        error
      );

      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(
        PREFIX + key,
        JSON.stringify(value)
      );

      return true;

    } catch (error) {
      console.error(
        "SYNTRA Storage: Write failed.",
        error
      );

      return false;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
      return true;

    } catch (error) {
      console.error(
        "SYNTRA Storage: Remove failed.",
        error
      );

      return false;
    }
  }

  /* ---------- Validation Helpers ---------- */

  function isObject(value) {
    return (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value)
    );
  }

  function uniqueStrings(values) {
    if (!Array.isArray(values)) return [];

    return [
      ...new Set(
        values.filter(
          value =>
            typeof value === "string" &&
            value.trim() !== ""
        )
      )
    ];
  }

  /* ---------- Settings Management ---------- */

  function normalizeSettings(settings) {
    const saved = isObject(settings) ? settings : {};

    let volume = Number(saved.volume);

    if (!Number.isFinite(volume)) {
      volume = DEFAULT_SETTINGS.volume;
    }

    // دعم القيم القديمة من 0 إلى 100.
    if (volume > 1) {
      volume = volume / 100;
    }

    volume = Math.min(1, Math.max(0, volume));

    return {
      ...DEFAULT_SETTINGS,
      ...saved,

      theme:
        saved.theme === "light" ? "light" : "dark",

      language:
        saved.language === "en" ? "en" : "ar",

      audioEnabled:
        typeof saved.audioEnabled === "boolean"
          ? saved.audioEnabled
          : DEFAULT_SETTINGS.audioEnabled,

      soundEffectsEnabled:
        typeof saved.soundEffectsEnabled === "boolean"
          ? saved.soundEffectsEnabled
          : DEFAULT_SETTINGS.soundEffectsEnabled,

      volume,

      soundscape:
        typeof saved.soundscape === "string" &&
        saved.soundscape.trim()
          ? saved.soundscape
          : DEFAULT_SETTINGS.soundscape
    };
  }

  function getSettings() {
    const saved = read("settings", {});
    const settings = normalizeSettings(saved);

    return settings;
  }

  function saveSettings(settings) {
    if (!isObject(settings)) {
      return false;
    }

    const current = getSettings();

    const normalized = normalizeSettings({
      ...current,
      ...settings
    });

    return write("settings", normalized);
  }

  /* ---------- Progress Management ---------- */

  function normalizeLessons(lessons) {
    if (!Array.isArray(lessons)) {
      return [];
    }

    const normalized = [];
    const seen = new Set();

    lessons.forEach(lesson => {
      let item;

      // ترحيل البيانات القديمة التي كانت نصوصًا.
      if (typeof lesson === "string") {
        item = {
          id: lesson,
          fieldId: null
        };
      }

      // دعم الدروس المخزنة ككائنات.
      else if (
        isObject(lesson) &&
        typeof lesson.id === "string"
      ) {
        item = {
          ...lesson,
          id: lesson.id,
          fieldId:
            typeof lesson.fieldId === "string"
              ? lesson.fieldId
              : null
        };
      }

      else {
        return;
      }

      if (!item.id.trim() || seen.has(item.id)) {
        return;
      }

      seen.add(item.id);
      normalized.push(item);
    });

    return normalized;
  }

  function normalizeProgress(progress) {
    const saved = isObject(progress) ? progress : {};

    return {
      ...DEFAULT_PROGRESS,
      ...saved,

      completedLessons: normalizeLessons(
        saved.completedLessons
      ),

      completedUnits: uniqueStrings(
        saved.completedUnits
      ),

      completedFields: uniqueStrings(
        saved.completedFields
      ),

      currentField:
        typeof saved.currentField === "string"
          ? saved.currentField
          : null,

      currentLesson:
        typeof saved.currentLesson === "string"
          ? saved.currentLesson
          : null,

      assessments: Array.isArray(saved.assessments)
        ? saved.assessments.filter(isObject)
        : [],

      achievements: Array.isArray(saved.achievements)
        ? saved.achievements.filter(
            item =>
              typeof item === "string" ||
              isObject(item)
          )
        : []
    };
  }

  function getProgress() {
    const saved = read("progress", {});
    const progress = normalizeProgress(saved);

    // حفظ النسخة الموحدة عند اكتشاف بيانات قديمة.
    try {
      if (
        JSON.stringify(saved) !==
        JSON.stringify(progress)
      ) {
        write("progress", progress);
      }
    } catch (error) {
      console.error(
        "SYNTRA Storage: Migration failed.",
        error
      );
    }

    return progress;
  }

  function saveProgress(progress) {
    if (!isObject(progress)) {
      return false;
    }

    const current = getProgress();

    const normalized = normalizeProgress({
      ...current,
      ...progress
    });

    return write("progress", normalized);
  }

  /* ---------- Lesson Completion ---------- */

  function completeLesson(lessonId, fieldId = null) {
    if (
      typeof lessonId !== "string" ||
      !lessonId.trim()
    ) {
      return false;
    }

    const progress = getProgress();

    const existing = progress.completedLessons.find(
      lesson => lesson.id === lessonId
    );

    if (existing) {
      // تحديث المجال إذا لم يكن معروفًا سابقًا.
      if (!existing.fieldId && fieldId) {
        existing.fieldId = fieldId;

        return saveProgress(progress);
      }

      return false;
    }

    progress.completedLessons.push({
      id: lessonId,
      fieldId:
        typeof fieldId === "string" ? fieldId : null
    });

    return saveProgress(progress);
  }

  /* ---------- Assessment Management ---------- */

  function saveAssessment(assessment) {
    if (!isObject(assessment)) {
      return false;
    }

    const progress = getProgress();

    progress.assessments.push({
      ...assessment,
      savedAt: new Date().toISOString()
    });

    return saveProgress(progress);
  }

  /* ---------- Progress Reset ---------- */

  function resetProgress() {
    const success = remove("progress");

    return success ? getProgress() : null;
  }

  /* ---------- Public API ---------- */

  return {
    read,
    write,
    remove,

    getSettings,
    saveSettings,

    getProgress,
    saveProgress,

    completeLesson,
    saveAssessment,
    resetProgress
  };

})();
