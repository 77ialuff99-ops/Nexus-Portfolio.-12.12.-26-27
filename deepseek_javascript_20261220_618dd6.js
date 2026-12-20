/* ============================================================
   PVHarkez — аудио-движок
   ============================================================ */
'use strict';

const Audio = {
  ctx: null,
  master: null,
  musicGain: null,
  sfxGain: null,
  reverb: null,
  musicOn: true,
  sfxOn: true,
  musicTimer: null,
  menuTimer: null,
  step: 0,
  menuStep: 0,
  bpm: 92,
  menuBpm: 100,

  init(){
    if(this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.65;
    this.master.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.22;
    this.musicGain.connect(this.master);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.55;
    this.sfxGain.connect(this.master);

    const delay = this.ctx.createDelay(0.6);
    delay.delayTime.value = 0.28;
    const fb = this.ctx.createGain();
    fb.gain.value = 0.25;
    delay.connect(fb);
    fb.connect(delay);
    const wet = this.ctx.createGain();
    wet.gain.value = 0.18;
    delay.connect(wet);
    wet.connect(this.master);
    this.reverb = delay;
  },

  resume(){
    if(this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  setMusicOn(v){
    this.musicOn = v;
    if(!v){
      this.stopMusic();
      this.stopMenuMusic();
    } else {
      if(Game.state === 'menu') this.startMenuMusic();
      else if(Game.state === 'playing') this.startMusic();
    }
  },

  setSfxOn(v){
    this.sfxOn = v;
    if(this.sfxGain) this.sfxGain.gain.value = v ? 0.55 : 0;
  },

  tone(freq, dur, type = 'sine', vol = 0.2, when = 0, dest = null, filter = 0){
    if(!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if(filter){
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filter;
      f.Q.value = 2;
      o.connect(f);
      f.connect(g);
    } else {
      o.connect(g);
    }
    g.connect(dest || this.sfxGain);
    o.start(t);
    o.stop(t + dur + 0.02);
  },

  noise(dur, vol = 0.2, when = 0, filterFreq = 1200, q = 1, dest = null){
    if(!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for(let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest || this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  },

  /* -------- SFX -------- */
  sfxPlant(){ this.tone(520, 0.12, 'triangle', 0.18); this.tone(780, 0.10, 'sine', 0.12, 0.05); this.noise(0.08, 0.08, 0, 600, 2); },
  sfxShoot(){ this.tone(880, 0.06, 'square', 0.08); this.noise(0.05, 0.06, 0, 1800, 3); },
  sfxHit(){ this.noise(0.07, 0.12, 0, 400, 1.5); this.tone(160, 0.08, 'sawtooth', 0.10); },
  sfxEat(){ this.noise(0.12, 0.14, 0, 220, 2); this.tone(110, 0.12, 'sawtooth', 0.12); },
  sfxZombie(){ this.tone(90, 0.25, 'sawtooth', 0.10); this.tone(70, 0.3, 'triangle', 0.08, 0.05); },
  sfxExplode(){ this.noise(0.4, 0.28, 0, 180, 1); this.tone(60, 0.35, 'sawtooth', 0.18); },
  sfxCoin(){ this.tone(1200, 0.08, 'sine', 0.14); this.tone(1600, 0.10, 'sine', 0.12, 0.06); },
  sfxWave(){ this.tone(220, 0.4, 'sawtooth', 0.14); this.tone(330, 0.4, 'triangle', 0.10, 0.1); this.noise(0.6, 0.10, 0, 300, 1); },
  sfxGameOver(){ this.tone(200, 0.8, 'sawtooth', 0.22); this.tone(150, 1.0, 'triangle', 0.18, 0.15); this.tone(90, 1.4, 'sine', 0.22, 0.3); },
  sfxWin(){ [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.16, i * 0.12)); },
  sfxSelect(){ this.tone(660, 0.05, 'triangle', 0.08); },
  sfxAch(){ [660, 880, 1320].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.12, i * 0.08)); },
  sfxLaser(){ this.tone(1500, 0.2, 'sawtooth', 0.1); },
  sfxSpore(){ this.tone(400, 0.1, 'sine', 0.08); this.noise(0.08, 0.06, 0, 900, 2); },

  /* -------- Игровая музыка (тёмный эмбиент) -------- */
  startMusic(){
    if(!this.ctx || this.musicTimer) return;
    this.step = 0;
    const stepDur = 60 / this.bpm / 2;
    this.musicTimer = setInterval(() => this.musicTick(), stepDur * 1000);
  },

  stopMusic(){
    if(this.musicTimer){
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  },

  musicTick(){
    if(!this.musicOn || !this.ctx) return;
    const s = this.step % 32;
    const bass = [55,55,0,55,55,65.4,0,55,49,49,0,49,49,58.3,0,49,
                  55,55,0,55,55,65.4,0,55,41.2,41.2,0,41.2,46.2,49,0,41.2];
    const b = bass[s];
    if(b) this.tone(b, 0.22, 'sawtooth', 0.16, 0, this.musicGain, 200);
    const arp = [220,0,261.6,0,329.6,0,293.7,0,220,0,261.6,0,349.2,0,329.6,0,
                 196,0,233.1,0,293.7,0,261.6,0,196,0,233.1,0,311.1,0,293.7,0];
    const a = arp[s];
    if(a) this.tone(a, 0.18, 'triangle', 0.07, 0, this.musicGain, 1200);
    if(s % 8 === 0) this.noise(0.18, 0.14, 0, 90, 1, this.musicGain);
    if(s % 8 === 4) this.noise(0.06, 0.08, 0, 2500, 2, this.musicGain);
    if(s % 16 === 12) this.noise(0.10, 0.10, 0, 500, 1.5, this.musicGain);
    this.step++;
  },

  /* -------- Меню: рифф в стиле Back in Black -------- */
  startMenuMusic(){
    if(!this.ctx || this.menuTimer) return;
    this.menuStep = 0;
    const stepDur = 60 / this.menuBpm / 2;
    this.menuTimer = setInterval(() => this.menuTick(), stepDur * 1000);
  },

  stopMenuMusic(){
    if(this.menuTimer){
      clearInterval(this.menuTimer);
      this.menuTimer = null;
    }
  },

  menuTick(){
    if(!this.musicOn || !this.ctx) return;
    const s = this.menuStep % 32;
    const riff = [
      659.25, 659.25, 0, 659.25, 0, 587.33, 0, 659.25,
      0, 659.25, 0, 880.00, 0, 783.99, 0, 523.25,
      659.25, 659.25, 0, 659.25, 0, 587.33, 0, 659.25,
      0, 659.25, 0, 880.00, 0, 783.99, 0, 523.25
    ];
    const f = riff[s];
    if(f){
      const t = this.ctx.currentTime;
      const o1 = this.ctx.createOscillator();
      o1.type = 'sawtooth';
      o1.frequency.value = f;
      const o2 = this.ctx.createOscillator();
      o2.type = 'square';
      o2.frequency.value = f * 0.5;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      const f1 = this.ctx.createBiquadFilter();
      f1.type = 'lowpass';
      f1.frequency.value = 1400;
      f1.Q.value = 6;
      const ws = this.ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for(let i = 0; i < 256; i++){
        const x = (i / 128) - 1;
        curve[i] = Math.tanh(x * 2.5);
      }
      ws.curve = curve;
      o1.connect(f1);
      o2.connect(f1);
      f1.connect(ws);
      ws.connect(g);
      g.connect(this.musicGain);
      o1.start(t);
      o2.start(t);
      o1.stop(t + 0.18);
      o2.stop(t + 0.18);
    }
    if(s % 2 === 0){
      const bassF = s % 16 < 8 ? 82.41 : 73.42;
      this.tone(bassF, 0.18, 'sawtooth', 0.12, 0, this.musicGain, 150);
    }
    if(s % 8 === 0) this.noise(0.15, 0.18, 0, 80, 1, this.musicGain);
    if(s % 8 === 4) this.noise(0.06, 0.12, 0, 2200, 2, this.musicGain);
    if(s % 16 === 14) this.noise(0.10, 0.14, 0, 400, 1.5, this.musicGain);
    this.menuStep++;
  }
};