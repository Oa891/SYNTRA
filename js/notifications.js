
/* =========================================
   SYNTRA - Notification Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE_KEY = "syntra_notifications";
  const MAX_NOTIFICATIONS = 100;

  const NotificationEngine = {
    initialized: false,
    notifications: [],

    load() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];

        this.notifications = Array.isArray(parsed)
          ? parsed
          : [];
      } catch (error) {
        console.error(
          "SYNTRA Notifications: Could not load data.",
          error
        );

        this.notifications = [];
      }
    },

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

    create({
      title,
      message,
      type = "info",
      link = null
    } = {}) {
      if (!title || !message) return null;

      const notification = {
        id: this.createId(),
        title: String(title),
        message: String(message),
        type,
        link,
        read: false,
        createdAt: new Date().toISOString()
      };

      this.notifications.unshift(notification);

      this.notifications = this.notifications.slice(
        0,
        MAX_NOTIFICATIONS
      );

      this.save();
      this.emitUpdate();

      return notification;
    },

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

    getAll() {
      return [...this.notifications];
    },

    getUnread() {
      return this.notifications.filter(
        item => !item.read
      );
    },

    getUnreadCount() {
      return this.getUnread().length;
    },

    markAsRead(id) {
      const notification = this.notifications.find(
        item => item.id === id
      );

      if (!notification) return false;

      notification.read = true;

      this.save();
      this.emitUpdate();

      return true;
    },

    markAllAsRead() {
      this.notifications.forEach(item => {
        item.read = true;
      });

      this.save();
      this.emitUpdate();
    },

    remove(id) {
      const previousLength = this.notifications.length;

      this.notifications = this.notifications.filter(
        item => item.id !== id
      );

      if (this.notifications.length === previousLength) {
        return false;
      }

      this.save();
      this.emitUpdate();

      return true;
    },

    clearAll() {
      this.notifications = [];

      this.save();
      this.emitUpdate();
    },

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

    bindEvents() {
      window.addEventListener(
        "syntra:progresschange",
        event => {
          const detail = event.detail || {};

          if (detail.type === "lesson") {
            this.create({
              title: "أحسنت! درس جديد مكتمل",
              message: "تم تسجيل تقدمك في هذا الدرس.",
              type: "success"
            });
          }

          if (detail.type === "unit") {
            this.create({
              title: "اكتملت الوحدة",
              message: "لقد أنهيت وحدة تعليمية جديدة.",
              type: "success"
            });
          }

          if (detail.type === "field") {
            this.create({
              title: "إنجاز جديد!",
              message: "لقد أكملت مجالًا تعليميًا.",
              type: "achievement"
            });
          }
        }
      );
    },

    init() {
      if (this.initialized) return;

      this.initialized = true;

      this.load();
      this.bindEvents();

      console.log(
        "SYNTRA: Notification engine initialized."
      );
    }
  };

  window.SYNTRA_NOTIFICATIONS = NotificationEngine;

})();
