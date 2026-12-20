/* ============================================================
   PVHarkez — частицы, всплывающий текст, орбы
   ============================================================ */
'use strict';

const Particles = {
  list: [],

  add(x, y, vx, vy, life, color, size, gravity = 0){
    if(this.list.length > CONFIG.MAX_PARTICLES) return;
    this.list.push({ x, y, vx, vy, life, maxLife: life, color, size, gravity });
  },

  burst(x, y, count, color, speed = 120){
    for(let i = 0; i < count; i++){
      const a = Utils.rnd(0, Math.PI * 2);
      const s = Utils.rnd(speed * 0.3, speed);
      this.add(x, y, Math.cos(a) * s, Math.sin(a) * s, Utils.rnd(0.3, 0.8), color, Utils.rnd(2, 5), 120);
    }
  },

  update(dt){
    for(let i = this.list.length - 1; i >= 0; i--){
      const p = this.list[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      if(p.life <= 0) this.list.splice(i, 1);
    }
  },

  clear(){
    this.list = [];
  },

  render(ctx){
    for(const p of this.list){
      ctx.globalAlpha = Utils.clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
};

const FloatingTexts = {
  list: [],

  add(x, y, text, color = '#ffe14d'){
    this.list.push({ x, y, text, color, life: 1.2, maxLife: 1.2, vy: -40 });
  },

  update(dt){
    for(let i = this.list.length - 1; i >= 0; i--){
      const f = this.list[i];
      f.life -= dt;
      f.y += f.vy * dt;
      f.vy *= 0.96;
      if(f.life <= 0) this.list.splice(i, 1);
    }
  },

  clear(){
    this.list = [];
  },

  render(ctx){
    for(const f of this.list){
      ctx.globalAlpha = Utils.clamp(f.life / f.maxLife, 0, 1);
      ctx.fillStyle = f.color;
      ctx.font = 'bold 18px Courier New';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 6;
      ctx.fillText(f.text, f.x, f.y);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }
};

const Orbs = {
  list: [],

  spawn(x, y){
    this.list.push({
      x, y,
      targetX: 80,
      targetY: 680,
      value: CONFIG.ORB_VALUE,
      life: CONFIG.ORB_LIFETIME,
      collected: false,
      t: 0
    });
  },

  update(dt){
    for(let i = this.list.length - 1; i >= 0; i--){
      const s = this.list[i];
      if(s.collected){ this.list.splice(i, 1); continue; }
      s.t += dt;
      s.life -= dt;
      s.x = Utils.lerp(s.x, s.targetX, dt * 1.5);
      s.y = Utils.lerp(s.y, s.targetY, dt * 1.5);
      if(s.life <= 0) s.collected = true;
    }
  },

  collectAt(px, py){
    for(const s of this.list){
      if(!s.collected && Utils.dist(px, py, s.x, s.y) < 38){
        s.collected = true;
        return s;
      }
    }
    return null;
  },

  clear(){
    this.list = [];
  },

  render(ctx, time){
    for(const s of this.list){
      if(s.collected) continue;
      const pulse = 1 + Math.sin(time * 6 + s.t * 3) * 0.15;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(time * 1.5);
      ctx.shadowColor = '#ffe14d';
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#ffe14d';
      for(let i = 0; i < 8; i++){
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -8 * pulse);
        ctx.lineTo(4 * pulse, -18 * pulse);
        ctx.lineTo(-4 * pulse, -18 * pulse);
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 10 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9d00';
      ctx.beginPath();
      ctx.arc(0, 0, 6 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.shadowBlur = 0;
    }
  }
};