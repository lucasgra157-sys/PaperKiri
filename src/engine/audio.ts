import { clamp } from './paperCraft';

const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
const CHORDS = [130.81, 110.0, 174.61, 98.0];

export class StudioAudio {
  actx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  musicGain: GainNode | null = null;
  sfxGain: GainNode | null = null;
  recDest: MediaStreamAudioDestinationNode | null = null;
  noiseBuf: AudioBuffer | null = null;
  soundOn = true;
  musicVol = 0.55;
  sfxVol = 0.8;
  importedBuffer: AudioBuffer | null = null;
  importedSrc: AudioBufferSourceNode | null = null;
  private nextNoteTime = 0;
  private noteCount = 0;
  private melIdx = 3;
  private timer: number | null = null;
  private isPlayingFn: () => boolean = () => true;

  bindPlayingCheck(fn: () => boolean) {
    this.isPlayingFn = fn;
  }

  ensure(): boolean {
    if (this.actx) {
      if (this.actx.state === 'suspended') void this.actx.resume();
      return true;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    try {
      this.actx = new AC();
    } catch {
      return false;
    }
    this.masterGain = this.actx.createGain();
    this.masterGain.gain.value = this.soundOn ? 1 : 0;
    this.masterGain.connect(this.actx.destination);

    this.musicGain = this.actx.createGain();
    this.musicGain.gain.value = this.musicVol;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.actx.createGain();
    this.sfxGain.gain.value = this.sfxVol;
    this.sfxGain.connect(this.masterGain);

    try {
      this.recDest = this.actx.createMediaStreamDestination();
      this.musicGain.connect(this.recDest);
      this.sfxGain.connect(this.recDest);
    } catch {
      this.recDest = null;
    }

    this.noiseBuf = this.actx.createBuffer(1, Math.floor(this.actx.sampleRate * 1.5), this.actx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    this.nextNoteTime = this.actx.currentTime + 0.15;
    if (this.timer === null) {
      this.timer = window.setInterval(() => this.musicTick(), 200);
    }
    if (this.importedBuffer) this.startImported();
    return true;
  }

  private musicTick() {
    if (!this.actx || this.importedBuffer) return;
    if (!this.isPlayingFn()) {
      this.nextNoteTime = this.actx.currentTime + 0.15;
      return;
    }
    while (this.nextNoteTime < this.actx.currentTime + 0.55) {
      this.scheduleNote(this.nextNoteTime);
      this.nextNoteTime += 0.5;
      this.noteCount++;
    }
  }

  private pluckTo(dest: AudioNode, f: number, t: number, g: number) {
    if (!this.actx) return;
    const o = this.actx.createOscillator();
    const o2 = this.actx.createOscillator();
    const gn = this.actx.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    o2.type = 'sine';
    o2.frequency.value = f * 2;
    const g2 = this.actx.createGain();
    g2.gain.value = 0.35;
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(g, t + 0.008);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    o.connect(gn);
    o2.connect(g2);
    g2.connect(gn);
    gn.connect(dest);
    o.start(t);
    o2.start(t);
    o.stop(t + 1.4);
    o2.stop(t + 1.4);
  }

  private noiseSrc() {
    const s = this.actx!.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    return s;
  }

  private woodTick(t: number, g: number) {
    if (!this.actx || !this.musicGain) return;
    const s = this.noiseSrc();
    const bp = this.actx.createBiquadFilter();
    const gn = this.actx.createGain();
    bp.type = 'bandpass';
    bp.frequency.value = 1700;
    bp.Q.value = 6;
    gn.gain.setValueAtTime(g, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    s.connect(bp);
    bp.connect(gn);
    gn.connect(this.musicGain);
    s.start(t);
    s.stop(t + 0.09);

    const o = this.actx.createOscillator();
    const g2 = this.actx.createGain();
    o.type = 'sine';
    o.frequency.value = 190;
    g2.gain.setValueAtTime(g * 0.8, t);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g2);
    g2.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.08);
  }

  private scheduleNote(t: number) {
    if (!this.actx || !this.musicGain) return;
    const steps = [-2, -1, -1, 1, 1, 2];
    this.melIdx = clamp(this.melIdx + steps[Math.floor(Math.random() * 6)], 0, PENTA.length - 1);
    if (this.noteCount % 2 === 0 || Math.random() < 0.65) {
      this.pluckTo(this.musicGain, PENTA[this.melIdx], t, 0.14);
    }
    if (this.noteCount % 8 === 0) {
      const root = CHORDS[Math.floor(this.noteCount / 8) % 4];
      for (let i = 0; i < 3; i++) {
        const f = root * [1, 1.25, 1.5][i];
        const o = this.actx.createOscillator();
        const gn = this.actx.createGain();
        const lp = this.actx.createBiquadFilter();
        o.type = 'sine';
        o.frequency.value = f;
        o.detune.value = (i - 1) * 4;
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        gn.gain.setValueAtTime(0.0001, t);
        gn.gain.linearRampToValueAtTime(0.045, t + 0.7);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
        o.connect(lp);
        lp.connect(gn);
        gn.connect(this.musicGain);
        o.start(t);
        o.stop(t + 3.8);
      }
    }
    if (this.noteCount % 4 === 2) this.woodTick(t, 0.045);
  }

  rustle(v = 1) {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const s = this.noiseSrc();
    const bp = this.actx.createBiquadFilter();
    const gn = this.actx.createGain();
    bp.type = 'bandpass';
    bp.frequency.value = 850;
    bp.Q.value = 0.8;
    const curve = new Float32Array([0, 0.5, 0.15, 0.55, 0.2, 0.4, 0].map((n) => n * 0.5 * v));
    gn.gain.setValueCurveAtTime(curve, t, 0.3);
    s.connect(bp);
    bp.connect(gn);
    gn.connect(this.sfxGain);
    s.start(t);
    s.stop(t + 0.32);
  }

  pop(v = 1) {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const o = this.actx.createOscillator();
    const gn = this.actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.09);
    gn.gain.setValueAtTime(0.4 * v, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(gn);
    gn.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.14);
  }

  click() {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const o = this.actx.createOscillator();
    const gn = this.actx.createGain();
    o.type = 'square';
    o.frequency.value = 1500;
    gn.gain.setValueAtTime(0.18, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    o.connect(gn);
    gn.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.04);
  }

  sparkle() {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const fs = [1568, 2093, 2637, 3136];
    for (let i = 0; i < 4; i++) {
      const o = this.actx.createOscillator();
      const gn = this.actx.createGain();
      o.type = 'sine';
      o.frequency.value = fs[i];
      gn.gain.setValueAtTime(0.09, t + i * 0.06);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.06 + 0.32);
      o.connect(gn);
      gn.connect(this.sfxGain);
      o.start(t + i * 0.06);
      o.stop(t + i * 0.06 + 0.35);
    }
  }

  tada() {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const fs = [523.25, 659.25, 783.99, 1046.5];
    for (let i = 0; i < 4; i++) this.pluckTo(this.sfxGain, fs[i], t + i * 0.09, 0.26);
    this.sparkle();
  }

  snip() {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    for (let i = 0; i < 2; i++) {
      const s = this.noiseSrc();
      const bp = this.actx.createBiquadFilter();
      const gn = this.actx.createGain();
      bp.type = 'bandpass';
      bp.frequency.value = 2600;
      bp.Q.value = 2;
      gn.gain.setValueAtTime(0.24, t + i * 0.1);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.1 + 0.05);
      s.connect(bp);
      bp.connect(gn);
      gn.connect(this.sfxGain);
      s.start(t + i * 0.1);
      s.stop(t + i * 0.1 + 0.06);
    }
  }

  whoosh() {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const s = this.noiseSrc();
    const lp = this.actx.createBiquadFilter();
    const gn = this.actx.createGain();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(300, t);
    lp.frequency.exponentialRampToValueAtTime(1400, t + 0.45);
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(0.16, t + 0.12);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    s.connect(lp);
    lp.connect(gn);
    gn.connect(this.sfxGain);
    s.start(t);
    s.stop(t + 0.55);
  }

  thud(v = 1) {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const o = this.actx.createOscillator();
    const gn = this.actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(70, t + 0.1);
    gn.gain.setValueAtTime(0.26 * v, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(gn);
    gn.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.14);
  }

  fold() {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const s = this.noiseSrc();
    const bp = this.actx.createBiquadFilter();
    const gn = this.actx.createGain();
    bp.type = 'bandpass';
    bp.frequency.value = 520;
    bp.Q.value = 1.2;
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(0.18, t + 0.05);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    s.connect(bp);
    bp.connect(gn);
    gn.connect(this.sfxGain);
    s.start(t);
    s.stop(t + 0.25);
  }

  uiTick() {
    if (!this.actx || !this.sfxGain) return;
    const t = this.actx.currentTime;
    const o = this.actx.createOscillator();
    const gn = this.actx.createGain();
    o.type = 'square';
    o.frequency.value = 1200;
    gn.gain.setValueAtTime(0.06, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
    o.connect(gn);
    gn.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.03);
  }

  setSound(on: boolean) {
    this.soundOn = on;
    if (this.actx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(on ? 1 : 0, this.actx.currentTime, 0.04);
    }
  }

  setMusicVol(v: number) {
    this.musicVol = v;
    if (this.actx && this.musicGain && this.isPlayingFn()) {
      this.musicGain.gain.setTargetAtTime(v, this.actx.currentTime, 0.08);
    }
  }

  setSfxVol(v: number) {
    this.sfxVol = v;
    if (this.actx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(v, this.actx.currentTime, 0.05);
    }
  }

  musicDuck(paused: boolean) {
    if (this.actx && this.musicGain && this.importedBuffer) {
      this.musicGain.gain.setTargetAtTime(paused ? 0.0001 : this.musicVol, this.actx.currentTime, 0.15);
    }
  }

  startImported() {
    this.stopImported();
    if (!this.actx || !this.importedBuffer || !this.musicGain) return;
    this.importedSrc = this.actx.createBufferSource();
    this.importedSrc.buffer = this.importedBuffer;
    this.importedSrc.loop = true;
    this.importedSrc.connect(this.musicGain);
    this.importedSrc.start(0);
    this.musicDuck(!this.isPlayingFn());
  }

  stopImported() {
    if (this.importedSrc) {
      try {
        this.importedSrc.stop();
      } catch {
        // ignore
      }
      this.importedSrc = null;
    }
  }

  async importFile(file: File): Promise<string> {
    this.ensure();
    if (!this.actx) throw new Error('Áudio indisponível neste navegador.');
    const ab = await file.arrayBuffer();
    const buf = await this.actx.decodeAudioData(ab);
    this.importedBuffer = buf;
    this.startImported();
    return file.name;
  }

  resetMusic() {
    this.importedBuffer = null;
    this.stopImported();
    if (this.actx && this.musicGain) {
      this.nextNoteTime = this.actx.currentTime + 0.15;
      this.musicGain.gain.setTargetAtTime(this.isPlayingFn() ? this.musicVol : 0.0001, this.actx.currentTime, 0.1);
    }
  }
}
