
/* =========================================
   SYNTRA - Local Storage Manager
   ========================================= */

window.SYNTRA_STORAGE = (() => {
  const PREFIX = "syntra_";

  function read(key, fallback = null) {
    try {
      const value = localStorage.getItem(PREFIX + key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      console.error("SYNTRA storage read error:", error);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("SYNTRA storage write error:", error);
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(PREFIX + key);
  }

  function getSettings() {
    return read("settings", {
      theme: "dark",
      language: "ar",
      audioEnabled: false,
      soundEffectsEnabled: false,
      volume: 30,
      soundscape: "future-ambient"
    });
  }

  function saveSettings(settings) {
    return write("settings", settings);
  }

  function getProgress() {
    return read("progress", {
      completedLessons: [],
      completedUnits: [],
      completedFields: [],
      currentField: null,
      currentLesson: null,
      assessments: [],
      achievements: []
    });
  }

  function saveProgress(progress) {
    return write("progress", progress);
  }

  function completeLesson(lessonId) {
    const progress = getProgress();

    if (!progress.completedLessons.includes(lessonId)) {
      progress.completedLessons.push(lessonId);
      saveProgress(progress);
    }

    return progress;
  }

  function saveAssessment(assessment) {
    const progress = getProgress();

    progress.assessments.push({
      ...assessment,
      savedAt: new Date().toISOString()
    });

    saveProgress(progress);
    return progress;
  }

  function resetProgress() {
    remove("progress");
    return getProgress();
  }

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
