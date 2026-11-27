// All sound is synthesised with WebAudio — no audio files, no network.
// Each effect is a short oscillator phrase; the game stays silent until the
// player first interacts, as browsers require.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context && this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone({ frequency, endFrequency = null, seconds = 0.12, type = 'sine', volume = 0.12, when = 0 }) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  }

  // A quick three-note gobble when the turkey jumps.
  gobble() {
    this.tone({ frequency: 420, endFrequency: 300, seconds: 0.07, type: 'square', volume: 0.05 });
    this.tone({ frequency: 520, endFrequency: 360, seconds: 0.07, type: 'square', volume: 0.05, when: 0.07 });
    this.tone({ frequency: 460, endFrequency: 320, seconds: 0.08, type: 'square', volume: 0.05, when: 0.14 });
  }

  jump() {
    this.tone({ frequency: 280, endFrequency: 620, seconds: 0.14, type: 'triangle', volume: 0.1 });
  }

  pickup() {
    this.tone({ frequency: 880, seconds: 0.08, type: 'sine', volume: 0.12 });
    this.tone({ frequency: 1320, seconds: 0.1, type: 'sine', volume: 0.1, when: 0.07 });
  }

  golden() {
    [660, 880, 1100, 1320].forEach((frequency, index) => {
      this.tone({ frequency, seconds: 0.1, type: 'sine', volume: 0.1, when: index * 0.08 });
    });
  }

  hurt() {
    this.tone({ frequency: 160, endFrequency: 60, seconds: 0.3, type: 'sawtooth', volume: 0.14 });
  }

  // Two-tone alarm while the farmer is about to lunge.
  alarm() {
    this.tone({ frequency: 700, seconds: 0.09, type: 'square', volume: 0.06 });
    this.tone({ frequency: 520, seconds: 0.09, type: 'square', volume: 0.06, when: 0.1 });
  }

  hide() {
    this.tone({ frequency: 500, endFrequency: 900, seconds: 0.18, type: 'sine', volume: 0.07 });
  }

  escaped() {
    [523, 659, 784, 1047, 1319].forEach((frequency, index) => {
      this.tone({ frequency, seconds: 0.22, type: 'triangle', volume: 0.12, when: index * 0.13 });
    });
  }

  caught() {
    [392, 330, 262, 196].forEach((frequency, index) => {
      this.tone({ frequency, seconds: 0.25, type: 'sawtooth', volume: 0.09, when: index * 0.16 });
    });
  }
}
