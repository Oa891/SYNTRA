
/* =========================================
   SYNTRA - Audio Management Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const STORAGE = window.SYNTRA_STORAGE;

  if (!STORAGE) {
    console.error("SYNTRA Audio: Storage is missing.");
    return;
  }

  const DEFAULT_SETTINGS = {
    audioEnabled: false,
    soundEffectsEnabled: false,
    volume: 0.35,
    soundscape: "calm"
  };

  const SOUND_OPTIONS = {
    calm: {
      name: "Calm Future",
      description: "أجواء هادئة ومستقبلية"
    },

    ambient: {
      name: "Deep Space",
      description: "أجواء فضائية عميقة"
    },

    focus: {
      name: "Deep Focus",
      description: "أجواء تساعد على التركيز"
    },

    minimal: {
      name: "Minimal",
      description: "أجواء بسيطة وهادئة"
    }
  };

  const AudioEngine = {
    settings: { ...DEFAULT_SETTINGS },

    initialized: false,

    audioContext: null,
    masterGain: null,
    oscillators: [],
    soundscapeGain: null,

    getSettings() {
      const saved = STORAGE.getSettings() || {};

      return {
        ...DEFAULT_SETTINGS,
        ...saved
      };
    },

    saveSettings() {
      const current = STORAGE.getSettings() || {};

      STORAGE.saveSettings({
        ...current,
        audioEnabled: this.settings.audioEnabled,
        soundEffectsEnabled: this.settings.soundEffectsEnabled,
        volume: this.settings.volume,
        soundscape: this.settings.soundscape
      });
    },

    getOptions() {
      return SOUND_OPTIONS;
    },

    async createAudioContext() {
      if (this.audioContext) {
        if (this.audioContext.state === "suspended") {
          await this.audioContext.resume();
        }

        return;
      }

      const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

      if (!AudioContextClass) {
        throw new Error("Web Audio API is unavailable.");
      }

      this.audioContext = new AudioContextClass();

      this.masterGain =
        this.audioContext.createGain();

      this.soundscapeGain =
        this.audioContext.createGain();

      this.soundscapeGain.connect(this.masterGain);
      this.masterGain.connect(this.audioContext.destination);

      this.masterGain.gain.value = this.settings.volume;
      this.soundscapeGain.gain.value = 0;

      await this.audioContext.resume();
    },

    createOscillator(frequency, type, gainValue) {
      const oscillator =
        this.audioContext.createOscillator();

      const gain =
        this.audioContext.createGain();

      oscillator.type = type;
      oscillator.frequency.value = frequency;

      gain.gain.value = gainValue;

      oscillator.connect(gain);
      gain.connect(this.soundscapeGain);

      oscillator.start();

      this.oscillators.push({
        oscillator,
        gain
      });
    },

    createSoundscape() {
      if (!this.audioContext) return;

      this.stopSoundscape();

      const presets = {
        calm: [
          [110, "sine", 0.035],
          [164.81, "sine", 0.018],
          [220, "triangle", 0.009]
        ],

        ambient: [
          [82.41, "sine", 0.03],
          [123.47, "sine", 0.018],
          [185, "triangle", 0.009]
        ],

        focus: [
          [146.83, "sine", 0.025],
          [196, "sine", 0.014]
        ],

        minimal: [
          [130.81, "sine", 0.018]
        ]
      };

      const selected =
        presets[this.settings.soundscape] ||
        presets.calm;

      selected.forEach(([frequency, type, volume]) => {
        this.createOscillator(
          frequency,
          type,
          volume
        );
      });
    },

    stopSoundscape() {
      this.oscillators.forEach(({ oscillator }) => {
        try {
          oscillator.stop();
        } catch (_) {
          // Already stopped.
        }
      });

      this.oscillators = [];
    },

    async enable() {
      try {
        await this.createAudioContext();

        this.createSoundscape();

        const now = this.audioContext.currentTime;

        this.soundscapeGain.gain.cancelScheduledValues(now);
        this.soundscapeGain.gain.setTargetAtTime(
          1,
          now,
          0.8
        );

        this.settings.audioEnabled = true;

        this.saveSettings();

        return true;
      } catch (error) {
        console.error("SYNTRA Audio:", error);
        return false;
      }
    },

    disable() {
      if (this.audioContext && this.soundscapeGain) {
        const now = this.audioContext.currentTime;

        this.soundscapeGain.gain.cancelScheduledValues(now);
        this.soundscapeGain.gain.setTargetAtTime(
          0,
          now,
          0.2
        );
      }

      this.settings.audioEnabled = false;

      this.saveSettings();
    },

    async toggle() {
      if (this.settings.audioEnabled) {
        this.disable();
        return false;
      }

      return await this.enable();
    },

    setVolume(value) {
      const volume = Number(value);

      if (!Number.isFinite(volume)) return;

      this.settings.volume = Math.max(
        0,
        Math.min(1, volume)
      );

      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(
          this.settings.volume,
          this.audioContext.currentTime,
          0.1
        );
      }

      this.saveSettings();
    },

    async setSoundscape(name) {
      if (!SOUND_OPTIONS[name]) return false;

      this.settings.soundscape = name;

      if (this.settings.audioEnabled) {
        await this.enable();
      } else {
        this.saveSettings();
      }

      return true;
    },

    setSoundEffects(enabled) {
      this.settings.soundEffectsEnabled = Boolean(enabled);
      this.saveSettings();
    },

    async playEffect(frequency = 660) {
      if (!this.settings.soundEffectsEnabled) return;

      try {
        await this.createAudioContext();

        const oscillator =
          this.audioContext.createOscillator();

        const gain =
          this.audioContext.createGain();

        const now = this.audioContext.currentTime;

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(
          frequency,
          now
        );

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          now + 0.18
        );

        oscillator.connect(gain);
        gain.connect(this.masterGain);

        oscillator.start(now);
        oscillator.stop(now + 0.18);

      } catch (error) {
        console.error("SYNTRA Audio Effect:", error);
      }
    },

    async init() {
      if (this.initialized) return;

      this.settings = this.getSettings();
      this.initialized = true;

      // Audio never starts automatically.
      console.log("SYNTRA: Audio engine initialized.");
    },

    async destroy() {
      this.stopSoundscape();

      if (this.audioContext) {
        await this.audioContext.close();
      }

      this.audioContext = null;
      this.masterGain = null;
      this.soundscapeGain = null;

      this.initialized = false;
    }
  };

  window.SYNTRA_AUDIO = AudioEngine;

})();
