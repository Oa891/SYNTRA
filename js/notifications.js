
/* =========================================
   SYNTRA - Advanced Notification Engine
   Version: 2.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE_KEY = "syntra_notifications";
  const MAX_NOTIFICATIONS = 100;

  const VALID_TYPES = [
    "info",
    "success",
    "warning",
    "achievement",
    "assessment"
  ];

  const NotificationEngine = {
    initialized: false,
    notifications: [],
    listeners: [],

    /* ---------- Validation ---------- */

    isObject(value) {
      return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
      );
    },

    normalizeNotification(item) {
      if (!this.isObject(item)) return null;

      if (
        typeof item.id !== "string" ||
        typeof item.title !== "string" ||
        typeof item.message !== "string"
      ) {
        return null;
      }

      return {
        id: item.id,
        title: item.title,
        message: item.message,

        type: VALID_TYPES.includes(item.type)
          ? item.type
          : "info",

        link:
          typeof item.link === "string"
            ? item.link
            : null,

        read: item.read === true,

        createdAt:
          typeof item.createdAt === "string"
            ? item.createdAt
            : new Date().toISOString()
      };
    },

    /* ---------- Loading ---------- */

    load() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];

        this.notifications = Array.isArray(parsed)
          ? parsed
              .map(item => this.normalizeNotification(item))
              .filter(Boolean)
              .slice(0, MAX_NOTIFICATIONS)
          : [];

        return true;

      } catch (error) {
        console.error(
          "SYNTRA Notifications: Could not load data.",
          error
        );

        this.notifications = [];
        return false;
      }
    },

    /* ---------- Saving ---------- */

    save() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(
            this.notifications.slice(0, MAX_NOTIFICATIONS)
          )
        );

        return true;

      } catch (error) {
        console.error(
          "SYNTRA Notifications: Could not save data.",
          error
        );

        return false;
      }
    },

    /* ---------- IDs ---------- */

    createId() {
      if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
      ) {
        return window.crypto.randomUUID();
      }

      return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2)
      );
    },

    /* ---------- Create ---------- */

    create({
      title,
      message,
      type = "info",
      link = null,
      dedupeKey = null
    } = {}) {
      if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof message !== "string" ||
        !message.trim()
      ) {
        return null;
      }

      if (
        dedupeKey &&
        this.notifications.some(
          item => item.dedupeKey === dedupeKey
        )
      ) {
        return null;
      }

      const notification = {
        id: this.createId(),
        title: title.trim(),
        message: message.trim(),

        type: VALID_TYPES.includes(type)
          ? type
          : "info",

        link:
          typeof link === "string"
            ? link
            : null,

        read: false,

        createdAt: new Date().toISOString(),

        dedupeKey:
          typeof dedupeKey === "string"
            ? dedupeKey
            : null
      };

      const previous = this.notifications;

      this.notifications = [
        notification,
        ...previous
      ].slice(0, MAX_NOTIFICATIONS);

      if (!this.save()) {
        this.notifications = previous;
        return null;
      }

      this.emitUpdate();

      return { ...notification };
    },

    /* ---------- Retrieval ---------- */

    getAll() {
      return this.notifications.map(
        item => ({ ...item })
      );
    },

    getUnread() {
      return this.notifications
        .filter(item => !item.read)
        .map(item => ({ ...item }));
    },

    getUnreadCount() {
      return this.notifications.filter(
        item => !item.read
      ).length;
    },

    /* ---------- Mark As Read ---------- */

    markAsRead(id) {
      const notification = this.notifications.find(
        item => item.id === id
      );

      if (!notification || notification.read) {
        return false;
      }

      notification.read = true;

      if (!this.save()) {
        notification.read = false;
        return false;
      }

      this.emitUpdate();

      return true;
    },

    markAllAsRead() {
      const previous = this.notifications.map(
        item => item.read
      );

      this.notifications.forEach(item => {
        item.read = true;
      });

      if (!this.save()) {
        this.notifications.forEach((item, index) => {
          item.read = previous[index];
        });

        return false;
      }

      this.emitUpdate();

      return true;
    },

    /* ---------- Remove ---------- */

    remove(id) {
      const previous = this.notifications;

      const updated = previous.filter(
        item => item.id !== id
      );

      if (updated.length === previous.length) {
        return false;
      }

      this.notifications = updated;

      if (!this.save()) {
        this.notifications = previous;
        return false;
      }

      this.emitUpdate();

      return true;
    },

    clearAll() {
      const previous = this.notifications;

      this.notifications = [];

      if (!this.save()) {
        this.notifications = previous;
        return false;
      }

      this.emitUpdate();

      return true;
    },

    /* ---------- Events ---------- */

    emitUpdate() {
      window.dispatchEvent(
        new CustomEvent("syntra:notificationchange", {
          detail: {
            notifications: this.getAll(),
            unreadCount: this.getUnreadCount()
          }
        })
      );
    },

    handleProgressEvent(event) {
      const detail = event.detail || {};
      const type = detail.type;
      const item = detail.item;

      if (type === "lesson") {
        const lessonId =
          typeof item === "object"
            ? item.id
            : item;

        if (!lessonId) return;

        this.create({
          title: "أحسنت! درس جديد مكتمل",
          message: "تم تسجيل تقدمك في درس جديد.",
          type: "success",
          dedupeKey: "lesson:" + lessonId
        });
      }

      if (type === "unit") {
        if (!item) return;

        this.create({
          title: "اكتملت الوحدة",
          message: "لقد أنهيت وحدة تعليمية جديدة.",
          type: "success",
          dedupeKey: "unit:" + item
        });
      }

      if (type === "field") {
        if (!item) return;

        this.create({
          title: "إنجاز جديد!",
          message: "لقد أكملت مجالًا تعليميًا.",
          type: "achievement",
          dedupeKey: "field:" + item
        });
      }

      if (type === "assessment") {
        this.create({
          title: "تم تسجيل نتيجة الاختبار",
          message: "تم حفظ نتيجة تقييمك بنجاح.",
          type: "assessment"
        });
      }

      if (type === "achievement") {
        const achievementId =
          typeof item === "string"
            ? item
            : item && item.id;

        this.create({
          title: "إنجاز جديد!",
          message: "تمت إضافة إنجاز جديد إلى ملفك.",
          type: "achievement",
          dedupeKey: achievementId
            ? "achievement:" + achievementId
            : null
        });
      }
    },

    bindEvents() {
      if (this.listeners.length > 0) return;

      const progressHandler = event => {
        this.handleProgressEvent(event);
      };

      window.addEventListener(
        "syntra:progresschange",
        progressHandler
      );

      this.listeners.push({
        event: "syntra:progresschange",
        handler: progressHandler
      });
    },

    unbindEvents() {
      this.listeners.forEach(listener => {
        window.removeEventListener(
          listener.event,
          listener.handler
        );
      });

      this.listeners = [];
    },

    /* ---------- Initialization ---------- */

    init() {
      if (this.initialized) return;

      this.load();
      this.bindEvents();

      this.initialized = true;

      console.log(
        "SYNTRA: Advanced Notification Engine initialized."
      );
    },

    destroy() {
      this.unbindEvents();
      this.initialized = false;
    }
  };

  window.SYNTRA_NOTIFICATIONS = NotificationEngine;

})();
