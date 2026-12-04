/**
 * ============================================================================
 * CYBER ESCAPE - PROCEDURAL WEB AUDIO ENGINE
 * ============================================================================
 * Synthesizes cyberpunk ambient music loop and UI/gameplay SFX directly
 * via the Web Audio API (no external audio assets required).
 * ============================================================================
 */

(function (global) {
  'use strict';

  class CyberAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.musicPlaying = false;
      this._musicTimer = null;
      this._step = 0;
    }

    _ensureContext() {
      if (!this.enabled) return null;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (!this.enabled) {
        this.stopMusic();
      } else {
        this._ensureContext();
        this.startMusic();
      }
    }

    toggle() {
      this.setEnabled(!this.enabled);
      return this.enabled;
    }

    _playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
      const ctx = this._ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this._playTone(740, 0.06, 'triangle', 0.06);
    }

    playMove() {
      this._playTone(420, 0.08, 'sine', 0.07, 0);
      this._playTone(630, 0.10, 'triangle', 0.06, 0.04);
    }

    playStackPush() {
      this._playTone(520, 0.07, 'square', 0.04, 0);
      this._playTone(780, 0.09, 'triangle', 0.05, 0.05);
    }

    playStackPop() {
      this._playTone(680, 0.07, 'triangle', 0.05, 0);
      this._playTone(400, 0.10, 'sine', 0.06, 0.05);
    }

    playUnlock() {
      this._playTone(523.25, 0.10, 'triangle', 0.07, 0);
      this._playTone(659.25, 0.10, 'triangle', 0.07, 0.07);
      this._playTone(783.99, 0.14, 'sine', 0.08, 0.14);
      this._playTone(1046.5, 0.22, 'sine', 0.07, 0.22);
    }

    playError() {
      this._playTone(190, 0.14, 'sawtooth', 0.07, 0);
      this._playTone(145, 0.20, 'sawtooth', 0.07, 0.10);
    }

    playBfsPulse() {
      this._playTone(880, 0.05, 'sine', 0.04);
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this._playTone(n, 0.26, 'triangle', 0.08, idx * 0.09);
      });
    }

    playGameOver() {
      const notes = [330, 293.66, 246.94, 196];
      notes.forEach((n, idx) => {
        this._playTone(n, 0.24, 'sawtooth', 0.06, idx * 0.12);
      });
    }

    /**
     * Subtle low-volume cyberpunk synth arpeggio loop.
     */
    startMusic() {
      if (!this.enabled || this.musicPlaying) return;
      const ctx = this._ensureContext();
      if (!ctx) return;

      this.musicPlaying = true;
      const bassPattern = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
      const arpPattern = [440, 523.25, 659.25, 523.25, 440, 659.25, 783.99, 659.25];

      this._musicTimer = setInterval(() => {
        if (!this.enabled || !this.musicPlaying) return;
        const idx = this._step % bassPattern.length;
        this._playTone(bassPattern[idx], 0.28, 'triangle', 0.022, 0);
        if (this._step % 2 === 0) {
          this._playTone(arpPattern[idx], 0.18, 'sine', 0.015, 0.05);
        }
        this._step += 1;
      }, 360);
    }

    stopMusic() {
      this.musicPlaying = false;
      if (this._musicTimer) {
        clearInterval(this._musicTimer);
        this._musicTimer = null;
      }
    }
  }

  global.CyberAudio = new CyberAudio();
})(typeof window !== 'undefined' ? window : globalThis);

