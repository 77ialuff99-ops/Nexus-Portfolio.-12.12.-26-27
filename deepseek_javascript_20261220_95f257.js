/* ============================================================
   PVHarkez — отрисовка
   ============================================================ */
'use strict';

const Render = {
  ctx: null,
  cv: null,

  init(){
    this.cv = document.getElementById('cv');
    this.ctx = this.cv.getContext('2d');
  },

  frame(time){
    const ctx = this.ctx;
    ctx.save();
    if(Game.shake > 0){
      ctx.translate(Utils.rnd(-Game.shake, Game.shake), Utils.rnd(-Game.shake, Game.shake));
    }

    ctx.fillStyle = '#050706';
    ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);

    this.drawTopWall();
    this.drawGate();
    this.drawGrid();
    this.drawSpawnZone();
    this.drawHoverHighlight(time);
    this.drawPlants(time);
    this.drawEnemies(time);
    this.drawProjectiles();
    Particles.render(ctx);
    Orbs.render(ctx, time);
    FloatingTexts.render(ctx);
    this.drawDust(time);

    ctx.restore();
  },

  drawTopWall(){
    const ctx = this.ctx;
    ctx.fillStyle = '#07140c';
    ctx.fillRect(0, 0, CONFIG.W, 100);
    ctx.strokeStyle = 'rgba(57,255,20,.12)';
    ctx.lineWidth = 1;
    for(let x = 0; x < CONFIG.W; x += 40){
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 100);
      ctx.stroke();
    }
    for(let y = 0; y < 100; y += 20){
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CONFIG.W, y);
      ctx.stroke();
    }
  },

  drawGate(){
    const ctx = this.ctx;
    const x = 10;
    const y = CONFIG.GRID_Y - 20;
    const w = 110;
    const h = CONFIG.ROWS * CONFIG.CELL_H + 40;

    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#050706');
    g.addColorStop(0.5, '#0f3d1e');
    g.addColorStop(1, '#050706');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(57,255,20,.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    for(let i = 0; i < 9; i++){
      const yy = y + i * h / 9;
      ctx.beginPath();
      ctx.moveTo(x + 8, yy + 10);
      ctx.lineTo(x + w - 8, yy + 10);
      ctx.stroke();
    }

    for(let i = 0; i < 5; i++){
      const pulse = 0.5 + 0.5 * Math.sin(Game.time * 3 + i);
      ctx.fillStyle = i % 2
        ? `rgba(138,43,226,${0.5 + pulse * 0.5})`
        : `rgba(57,255,20,${0.5 + pulse * 0.5})`;
      ctx.fillRect(x + w / 2 - 6, y + 40 + i * 100, 12, 6);
    }

    ctx.fillStyle = 'rgba(255,157,0,.30)';
    for(let i = -h; i < h; i += 40){
      ctx.beginPath();
      ctx.moveTo(x, y + i);
      ctx.lineTo(x + w, y + i + 30);
      ctx.lineTo(x + w, y + i + 40);
      ctx.lineTo(x, y + i + 10);
      ctx.closePath();
      ctx.fill();
    }

    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 16px Courier New';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 12;
    ctx.fillText('ШЛЮЗ', 0, 0);
    ctx.restore();
    ctx.shadowBlur = 0;
  },

  drawGrid(){
    const ctx = this.ctx;
    for(let r = 0; r < CONFIG.ROWS; r++){
      for(let c = 0; c < CONFIG.COLS; c++){
        const x = CONFIG.GRID_X + c * CONFIG.CELL_W;
        const y = CONFIG.GRID_Y + r * CONFIG.CELL_H;
        const dark = (r + c) % 2;
        ctx.fillStyle = dark ? '#0a1a0f' : '#08150b';
        ctx.fillRect(x, y, CONFIG.CELL_W, CONFIG.CELL_H);
        ctx.strokeStyle = 'rgba(57,255,20,.10)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CONFIG.CELL_W - 1, CONFIG.CELL_H - 1);
        const seed = r * 17 + c * 13;
        ctx.fillStyle = `rgba(57,255,20,${0.02 + (seed % 5) * 0.008})`;
        ctx.beginPath();
        ctx.arc(x + (seed * 37) % CONFIG.CELL_W, y + (seed * 53) % CONFIG.CELL_H, 10 + (seed % 4) * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  drawSpawnZone(){
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(138,43,226,.10)';
    ctx.fillRect(CONFIG.W - 40, CONFIG.GRID_Y, 40, CONFIG.ROWS * CONFIG.CELL_H);
    ctx.strokeStyle = 'rgba(138,43,226,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CONFIG.W - 40, CONFIG.GRID_Y);
    ctx.lineTo(CONFIG.W - 40, CONFIG.GRID_Y + CONFIG.ROWS * CONFIG.CELL_H);
    ctx.stroke();
  },

  drawHoverHighlight(time){
    if(Game.state !== 'playing' || Dialog.active) return;
    if(Game.hoverCol < 0 || Game.hoverRow < 0) return;
    const ctx = this.ctx;
    const x = CONFIG.GRID_X + Game.hoverCol * CONFIG.CELL_W;
    const y = CONFIG.GRID_Y + Game.hoverRow * CONFIG.CELL_H;

    if(Game.shovel){
      ctx.strokeStyle = 'rgba(255,157,0,.85)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, CONFIG.CELL_W - 4, CONFIG.CELL_H - 4);
    } else if(Game.selected){
      const ok = Game.canPlace(Game.hoverCol, Game.hoverRow) && Game.energy >= PLANT_TYPES[Game.selected].cost;
      ctx.strokeStyle = ok ? 'rgba(57,255,20,.9)' : 'rgba(255,60,60,.75)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, CONFIG.CELL_W - 4, CONFIG.CELL_H - 4);
      if(ok){
        ctx.fillStyle = 'rgba(57,255,20,.10)';
        ctx.fillRect(x, y, CONFIG.CELL_W, CONFIG.CELL_H);
        ctx.globalAlpha = 0.5;
        const spr = getPlantSprite(Game.selected);
        if(spr){
          const size = 90;
          ctx.drawImage(spr, x + CONFIG.CELL_W / 2 - size / 2, y + CONFIG.CELL_H / 2 + 8 - size / 2, size, size);
        }
        ctx.globalAlpha = 1;
      }
    } else {
      ctx.strokeStyle = 'rgba(57,255,20,.20)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, CONFIG.CELL_W - 4, CONFIG.CELL_H - 4);
    }
  },

  drawPlants(time){
    const ctx = this.ctx;
    for(const p of Game.plants){
      if(!p.alive) continue;
      const scale = 0.9 * (0.3 + 0.7 * p.spawnAnim);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 34, 26 * scale, 8 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      const spr = getPlantSprite(p.type);
      const bob = Math.sin(time * 2 + p.x * 0.05) * 2;
      if(spr){
        const size = 100 * scale;
        ctx.drawImage(spr, p.x - size / 2, p.y - size / 2 + 8 + bob, size, size);
      }
      if(p.hp < p.maxHp){
        ctx.fillStyle = 'rgba(0,0,0,.7)';
        ctx.fillRect(p.x - 24, p.y - 42, 48, 5);
        const r = Utils.clamp(p.hp / p.maxHp, 0, 1);
        ctx.fillStyle = r > 0.5 ? '#39ff14' : r > 0.25 ? '#ffe14d' : '#ff4444';
        ctx.fillRect(p.x - 24, p.y - 42, 48 * r, 5);
      }
      if((p.type === 'chomper' || p.type === 'venus') && p.chomperChewing){
        ctx.strokeStyle = '#8a2be2';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const def = PLANT_TYPES[p.type];
        ctx.arc(p.x, p.y - 46, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p.chomperCooldown / def.cooldown));
        ctx.stroke();
      }
    }
  },

  drawEnemies(time){
    const ctx = this.ctx;
    for(const e of Game.enemies){
      if(!e.alive) continue;
      const def = ENEMY_TYPES[e.type];
      const r = Utils.clamp(e.hp / e.maxHp, 0, 1);
      const spr = getEnemySprite(e.type);
      const baseSize = def.size || 90;
      const scale = 0.6 + 0.4 * (1 - Math.max(0, e.spawnAnim));
      const size = baseSize * (e.spawnAnim > 0 ? scale : 1);

      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 32, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      if(e.hitFlash > 0) ctx.globalAlpha = 0.9 + Math.sin(time * 60) * 0.1;
      if(e.ghost) ctx.globalAlpha *= 0.55;

      if(spr){
        const bob = e.state === 'walk' ? Math.sin(time * 6 + e.id * 0.5) * 3 : Math.sin(time * 10) * 2;
        ctx.drawImage(spr, e.x - size / 2, e.y - size / 2 + 6 + bob, size, size);
      }
      ctx.globalAlpha = 1;

      if(e.hp < e.maxHp){
        ctx.fillStyle = 'rgba(0,0,0,.7)';
        const bw = (e.type === 'boss' || e.type === 'king' || e.type === 'king2' || e.type === 'overlord') ? 70 : 36;
        ctx.fillRect(e.x - bw / 2, e.y - 52, bw, 5);
        ctx.fillStyle = r > 0.5 ? '#39ff14' : r > 0.25 ? '#ffe14d' : '#ff4444';
        ctx.fillRect(e.x - bw / 2, e.y - 52, bw * r, 5);
      }

      if(e.slowTimer > 0){
        ctx.fillStyle = 'rgba(176,107,255,.30)';
        ctx.beginPath();
        ctx.arc(e.x, e.y, 32, 0, Math.PI * 2);
        ctx.fill();
      }
      if(e.burnTimer > 0){
        ctx.fillStyle = 'rgba(255,157,0,.30)';
        ctx.beginPath();
        ctx.arc(e.x, e.y, 30, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  drawProjectiles(){
    const ctx = this.ctx;
    for(const pr of Game.projectiles){
      const col = pr.type === 'ice' ? '#b06bff'
        : pr.type === 'fire' ? '#ff9d00'
        : pr.type === 'laser' ? '#ffe14d'
        : pr.type === 'spore' ? '#8a2be2'
        : pr.type === 'lightning' ? '#ffe14d'
        : pr.type === 'spike' ? '#eafff0'
        : '#39ff14';
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pr.x, pr.y);
      ctx.lineTo(pr.x - 14, pr.y);
      ctx.stroke();
    }
  },

  drawDust(time){
    if(Game.state === 'playing' && Math.random() < 0.3){
      if(Particles.list.length < 300){
        Particles.add(
          Utils.rnd(0, CONFIG.W),
          Utils.rnd(80, CONFIG.H),
          Utils.rnd(-10, 10),
          Utils.rnd(-20, -5),
          Utils.rnd(1, 3),
          'rgba(57,255,20,.25)',
          Utils.rnd(1, 2.5)
        );
      }
    }
  }
};