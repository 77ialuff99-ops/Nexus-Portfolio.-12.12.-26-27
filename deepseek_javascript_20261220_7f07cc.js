/* ============================================================
   PVHarkez — состояние и логика игры
   ============================================================ */
'use strict';

const Game = {
  state: 'menu',
  currentLevel: 0,
  saveData: null,
  energy: 0,
  wave: 0,
  waveTimer: 0,
  waveActive: false,
  waveSpawnQueue: [],
  waveSpawnTimer: 0,
  waveTotal: 0,
  waveKilled: 0,
  plants: [],
  enemies: [],
  projectiles: [],
  grid: [],
  enemyId: 0,
  shake: 0,
  flash: 0,
  sectorName: 'A-01',
  lastOrbTime: 0,
  lastZombieSound: 0,
  time: 0,
  score: 0,
  totalEnergyCollected: 0,
  selected: null,
  shovel: false,
  hoverCol: -1,
  hoverRow: -1,
  cardCooldowns: {},
  msgTimer: null,
  coinsEarned: 0,
  killsThisLevel: 0,
  plantsPlacedThisLevel: 0,
  levelStartTime: 0,
  damageTakenThisLevel: 0,
  stats: {
    waves: 0,
    kills: 0,
    bosses: 0,
    levels: 0
  },

  init(){
    this.saveData = Save.load() || Save.defaults();
    this.syncSettings();
  },

  syncSettings(){
    Audio.musicOn = this.saveData.settings.musicOn !== false;
    Audio.sfxOn = this.saveData.settings.sfxOn !== false;
    Audio.setSfxOn(Audio.sfxOn);
  },

  initGrid(){
    this.grid = [];
    for(let r = 0; r < CONFIG.ROWS; r++){
      this.grid[r] = [];
      for(let c = 0; c < CONFIG.COLS; c++){
        this.grid[r][c] = null;
      }
    }
  },

  cellCenter(col, row){
    return {
      x: CONFIG.GRID_X + col * CONFIG.CELL_W + CONFIG.CELL_W / 2,
      y: CONFIG.GRID_Y + row * CONFIG.CELL_H + CONFIG.CELL_H / 2
    };
  },

  canPlace(col, row){
    if(col < 0 || col >= CONFIG.COLS || row < 0 || row >= CONFIG.ROWS) return false;
    if(this.grid[row][col]) return false;
    return true;
  },

  isPlantUnlocked(typeKey){
    const def = PLANT_TYPES[typeKey];
    if(!def) return false;
    return def.unlockLevel <= this.saveData.unlockedLevels;
  },

  placePlant(col, row, typeKey){
    const def = PLANT_TYPES[typeKey];
    if(!def) return false;
    if(!this.isPlantUnlocked(typeKey)) return false;
    if(this.energy < def.cost) return false;
    if(this.cardCooldowns[typeKey] > 0) return false;
    if(!this.canPlace(col, row)) return false;

    const c = this.cellCenter(col, row);
    const hp = Upgrades.applyHealth(def.hp);
    const plant = {
      type: typeKey,
      col, row,
      x: c.x, y: c.y,
      hp, maxHp: hp,
      cooldown: Upgrades.applySpeed(def.cooldown || 0),
      alive: true,
      age: 0,
      spawnAnim: 0,
      chomperChewing: false,
      chomperCooldown: 0,
      spikeTimer: 0,
      fireTimer: 0
    };
    this.plants.push(plant);
    this.grid[row][col] = plant;
    this.energy -= def.cost;
    this.cardCooldowns[typeKey] = Upgrades.applyRecharge(def.recharge);
    this.plantsPlacedThisLevel++;
    Audio.sfxPlant();
    Particles.burst(c.x, c.y + 20, 10, '#39ff14', 80);
    AchievementManager.check('firstPlant', this.plantsPlacedThisLevel === 1);
    AchievementManager.check('plantmaster', this.plantsPlacedThisLevel >= 100);
    AchievementManager.check('plantmaster2', this.plantsPlacedThisLevel >= 1000);
    UI.updateHUD();
    return true;
  },

  removePlant(plant, silent = false){
    plant.alive = false;
    if(this.grid[plant.row] && this.grid[plant.row][plant.col] === plant){
      this.grid[plant.row][plant.col] = null;
    }
    if(!silent){
      Particles.burst(plant.x, plant.y, 16, '#8a2be2', 140);
      Audio.sfxHit();
    }
  },

  spawnEnemy(typeKey, row){
    const def = ENEMY_TYPES[typeKey];
    if(!def) return;
    const startX = CONFIG.W - 40 + Utils.rnd(0, 60);
    const c = this.cellCenter(0, row);
    this.enemies.push({
      id: this.enemyId++,
      type: typeKey,
      row,
      x: startX,
      y: c.y,
      hp: def.hp,
      maxHp: def.hp,
      speed: def.speed,
      damage: def.damage,
      attackRate: def.attackRate,
      attackTimer: 0,
      reward: def.reward,
      state: 'walk',
      slowTimer: 0,
      alive: true,
      hitFlash: 0,
      spawnAnim: 0.5,
      fireTimer: Utils.rnd(1, 3),
      burnTimer: 0,
      ghost: def.ability === 'ghost',
      bomber: def.ability === 'bomb',
      armor: def.ability === 'armor',
      spit: def.ability === 'spit',
      split: def.ability === 'split',
      poison: def.ability === 'poison'
    });
  },

  generateWave(cfg, waveNum){
    const queue = [];
    const baseCount = 4 + Math.floor(waveNum * 1.5);
    const isBoss = (waveNum === cfg.waves) && cfg.boss;
    const isBig = waveNum % 5 === 0;
    let total = baseCount;
    if(isBoss) total += 1;
    if(isBig) total += 3;

    for(let i = 0; i < total; i++){
      let type = Utils.pick(cfg.enemies);
      if(waveNum >= 4 && Math.random() < 0.2 && cfg.enemies.length > 1){
        type = Utils.pick(cfg.enemies);
      }
      queue.push({ type, row: Utils.rndi(0, CONFIG.ROWS - 1), delay: Utils.rnd(0.4, 1.5) });
    }
    if(isBoss){
      queue.push({ type: cfg.boss, row: Utils.rndi(0, CONFIG.ROWS - 1), delay: 2.5 });
    }
    return queue;
  },

  startWave(){
    if(this.waveActive || this.state !== 'playing') return;
    const cfg = LEVELS[this.currentLevel];
    this.wave++;
    const q = this.generateWave(cfg, this.wave);
    this.waveSpawnQueue = q;
    this.waveTotal = q.length;
    this.waveKilled = 0;
    this.waveActive = true;
    this.waveSpawnTimer = 1.0;
    this.waveTimer = 0;
    Audio.sfxWave();
    UI.showMessage(`ВОЛНА ${this.wave} / ${cfg.waves}`, 1.6);
    AchievementManager.check('wave5', this.wave >= 5);
    AchievementManager.check('wave10', this.wave >= 10);
    AchievementManager.check('wave15', this.wave >= 15);
    AchievementManager.check('wave20', this.wave >= 20);
    UI.updateHUD();
    UI.updateWaveBar();
  },

  startLevel(levelIdx){
    const cfg = LEVELS[levelIdx];
    this.currentLevel = levelIdx;
    this.state = 'playing';
    this.energy = Upgrades.applyEnergy(cfg.startEnergy);
    this.wave = 0;
    this.waveTimer = 0;
    this.waveActive = false;
    this.waveSpawnQueue = [];
    this.waveSpawnTimer = 0;
    this.waveTotal = 0;
    this.waveKilled = 0;
    this.plants = [];
    this.enemies = [];
    this.projectiles = [];
    Particles.clear();
    FloatingTexts.clear();
    Orbs.clear();
    this.selected = null;
    this.shovel = false;
    this.time = 0;
    this.enemyId = 0;
    this.cardCooldowns = {};
    Object.keys(PLANT_TYPES).forEach(k => this.cardCooldowns[k] = 0);
    this.sectorName = cfg.sector;
    this.lastOrbTime = 0;
    this.lastZombieSound = 0;
    this.score = 0;
    this.coinsEarned = 0;
    this.killsThisLevel = 0;
    this.plantsPlacedThisLevel = 0;
    this.damageTakenThisLevel = 0;
    this.levelStartTime = performance.now();
    this.initGrid();
    UI.buildCards();
    UI.updateHUD();
    UI.updateWaveBar();
    document.getElementById('overlay').classList.add('hide');
    Audio.init();
    Audio.resume();
    Audio.startMusic();
    Orbs.spawn(400, 300);
    Orbs.spawn(700, 420);
    Orbs.spawn(1000, 250);
    if(cfg.intro && cfg.intro.length) Dialog.show(cfg.intro);
    else UI.showMessage(`СЕКТОР ${this.sectorName}`, 2);
  },

  update(dt){
    if(this.state !== 'playing' || Dialog.active) return;
    this.time += dt;

    let anyCd = false;
    for(const k in this.cardCooldowns){
      if(this.cardCooldowns[k] > 0){
        this.cardCooldowns[k] = Math.max(0, this.cardCooldowns[k] - dt);
        anyCd = true;
      }
    }
    if(anyCd) UI.updateCards();

    const cfg = LEVELS[this.currentLevel];

    if(!this.waveActive){
      this.waveTimer += dt;
      const delay = this.wave === 0 ? CONFIG.WAVE_DELAY_FIRST : cfg.waveDelay;
      if(this.waveTimer >= delay){
        this.startWave();
        this.waveTimer = 0;
      }
    } else {
      this.waveTimer = 0;
    }

    if(this.waveActive && this.waveSpawnQueue.length > 0){
      this.waveSpawnTimer -= dt;
      if(this.waveSpawnTimer <= 0){
        const next = this.waveSpawnQueue.shift();
        this.spawnEnemy(next.type, next.row);
        this.waveSpawnTimer = next.delay;
      }
    }

    if(this.waveActive && this.waveSpawnQueue.length === 0 && this.enemies.length === 0){
      this.waveActive = false;
      this.waveTimer = 0;
      this.score += CONFIG.SCORE_PER_WAVE * this.wave;
      this.coinsEarned += Upgrades.applyCoins(CONFIG.COINS_PER_WAVE);
      this.stats.waves++;
      if(this.wave >= cfg.waves){
        this.winLevel();
        return;
      }
      UI.showMessage(`ВОЛНА ${this.wave} ОТБИТА`, 1.8);
      UI.updateWaveBar();
      this.energy += CONFIG.WAVE_BONUS;
      FloatingTexts.add(640, 360, '+' + CONFIG.WAVE_BONUS, '#ffe14d');
      UI.updateHUD();
    }

    this.updatePlants(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateOrbs(dt);
    Particles.update(dt);
    FloatingTexts.update(dt);

    if(this.time - this.lastOrbTime > CONFIG.ORB_INTERVAL){
      this.lastOrbTime = this.time;
      Orbs.spawn(Utils.rnd(300, 900), Utils.rnd(200, 600));
    }

    if(this.time - this.lastZombieSound > 3.5 && this.enemies.length > 0){
      this.lastZombieSound = this.time;
      if(Math.random() < 0.5) Audio.sfxZombie();
    }

    if(this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if(this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2);
    document.getElementById('flash').style.opacity = this.flash;
  },

  updatePlants(dt){
    for(const p of this.plants){
      if(!p.alive) continue;
      p.age += dt;
      if(p.spawnAnim < 1) p.spawnAnim = Math.min(1, p.spawnAnim + dt * 3);
      const def = PLANT_TYPES[p.type];

      if(p.type === 'sunflower'){
        p.cooldown -= dt;
        if(p.cooldown <= 0){
          p.cooldown = def.cooldown;
          Orbs.spawn(p.x + Utils.rnd(-20, 20), p.y - 10);
          Audio.tone(880, 0.15, 'sine', 0.1);
          Particles.burst(p.x, p.y - 10, 6, '#ffe14d', 60);
        }
      }

      if(p.type === 'bloom'){
        p.cooldown -= dt;
        if(p.cooldown <= 0){
          p.cooldown = def.cooldown;
          Orbs.spawn(p.x + Utils.rnd(-20, 20), p.y - 10);
          Orbs.spawn(p.x + Utils.rnd(-20, 20), p.y - 10);
          Audio.tone(1100, 0.2, 'sine', 0.12);
          Particles.burst(p.x, p.y - 10, 8, '#ffe14d', 80);
        }
      }

      if(p.type === 'magnet'){
        for(const s of Orbs.list){
          if(s.collected) continue;
          if(Utils.dist(p.x, p.y, s.x, s.y) < def.range){
            const dx = p.x - s.x;
            const dy = p.y - s.y;
            const d = Math.hypot(dx, dy) || 1;
            s.x += (dx / d) * 200 * dt;
            s.y += (dy / d) * 200 * dt;
          }
        }
      }

      if(p.type === 'tree'){
        for(const other of this.plants){
          if(other === p || !other.alive) continue;
          if(Utils.dist(p.x, p.y, other.x, other.y) < def.auraRadius){
            other.hp = Math.min(other.maxHp, other.hp + 20 * dt);
          }
        }
      }

      if(['peashooter','repeater','icepea','torch','gatling','laser','twin','frost','vine',
          'cactus','ember','shroom','magnetplant','coil','firewall'].includes(p.type)){
        p.cooldown -= dt;
        let target = null;
        for(const e of this.enemies){
          if(e.alive && e.row === p.row && e.x > p.x - 20){
            if(!target || e.x < target.x) target = e;
          }
        }
        if(target && p.cooldown <= 0){
          p.cooldown = Upgrades.applySpeed(def.cooldown);
          this.fireProjectile(p, def, target);
        }
      }

      if(p.type === 'mushroom'){
        p.cooldown -= dt;
        if(p.cooldown <= 0){
          p.cooldown = def.cooldown;
          for(let dr = -1; dr <= 1; dr++){
            const r = p.row + dr;
            if(r < 0 || r >= CONFIG.ROWS) continue;
            this.projectiles.push({
              x: p.x + 18, y: p.y - 10, vx: 380, vy: dr * 40,
              damage: Upgrades.applyDamage(def.damage),
              slow: 0, life: 3, type: 'spore', radius: 5, row: r
            });
          }
          Audio.sfxSpore();
        }
      }

      if(p.type === 'chomper' || p.type === 'venus'){
        if(p.chomperCooldown > 0) p.chomperCooldown -= dt;
        if(!p.chomperChewing){
          for(const e of this.enemies){
            if(e.alive && e.row === p.row && Math.abs(e.x - p.x) < def.range
               && e.type !== 'ghost' && e.type !== 'wraith'
               && e.type !== 'boss' && e.type !== 'king' && e.type !== 'king2' && e.type !== 'overlord'){
              e.alive = false;
              p.chomperChewing = true;
              p.chomperCooldown = def.cooldown;
              Audio.tone(140, 0.2, 'sawtooth', 0.2);
              Audio.noise(0.15, 0.1, 0, 300, 2);
              Particles.burst(e.x, e.y, 12, '#8a2be2', 100);
              this.energy += e.reward;
              this.score += e.reward;
              this.waveKilled++;
              this.killsThisLevel++;
              this.stats.kills++;
              FloatingTexts.add(e.x, e.y, '+' + e.reward, '#ffe14d');
              UI.updateHUD();
              UI.updateWaveBar();
              break;
            }
          }
        } else if(p.chomperCooldown <= 0){
          p.chomperChewing = false;
        }
      }

      if(['spikeweed','thorns','spike2','gas'].includes(p.type)){
        p.spikeTimer -= dt;
        if(p.spikeTimer <= 0){
          p.spikeTimer = def.damageInterval || 0.5;
          for(const e of this.enemies){
            if(e.alive && e.row === p.row && Math.abs(e.x - p.x) < def.range && !e.ghost){
              e.hp -= Upgrades.applyDamage(def.damage);
              e.hitFlash = 0.15;
            }
          }
        }
      }

      if(p.type === 'cherry' || p.type === 'nuke'){
        if(p.age > (def.fuse || 1.0)){
          const cx = p.x, cy = p.y;
          const radius = def.range;
          for(const e of this.enemies){
            if(e.alive && Math.abs(e.x - cx) < radius && Math.abs(e.y - cy) < radius && !e.ghost){
              e.hp -= Upgrades.applyDamage(def.damage);
              e.hitFlash = 0.3;
            }
          }
          Particles.burst(cx, cy, 40, '#8a2be2', 300);
          Particles.burst(cx, cy, 30, '#ffe14d', 250);
          Audio.sfxExplode();
          this.shake = 12;
          this.flash = 0.4;
          this.removePlant(p, true);
          UI.updateHUD();
        }
      }
    }
  },

  fireProjectile(p, def, target){
    const shots = def.projectiles || 1;
    const projType = def.projectileType || 'pea';
    if(projType === 'laser' || def.pierce){
      this.projectiles.push({
        x: p.x + 18, y: p.y - 10, vx: 900, vy: 0,
        damage: Upgrades.applyDamage(def.damage),
        slow: 0, life: 2, type: 'laser', radius: 10, row: p.row
      });
      Audio.sfxLaser();
      return;
    }
    for(let s = 0; s < shots; s++){
      setTimeout(() => {
        if(!p.alive || this.state !== 'playing') return;
        this.projectiles.push({
          x: p.x + 18, y: p.y - 10,
          vx: projType === 'spike' ? 500 : 420,
          vy: 0,
          damage: Upgrades.applyDamage(def.damage),
          slow: def.slow ? Upgrades.applySlow(def.slow) : 0,
          burn: def.burn || 0,
          life: 4,
          type: projType,
          radius: projType === 'laser' ? 10 : 6,
          row: p.row
        });
        Audio.sfxShoot();
      }, s * 100);
    }
  },

  updateEnemies(dt){
    for(const e of this.enemies){
      if(!e.alive) continue;
      if(e.spawnAnim > 0) e.spawnAnim -= dt;
      if(e.hitFlash > 0) e.hitFlash -= dt;
      if(e.slowTimer > 0) e.slowTimer -= dt;
      if(e.burnTimer > 0){
        e.burnTimer -= dt;
        e.hp -= 8 * dt;
      }

      if(e.spit){
        e.fireTimer -= dt;
        if(e.fireTimer <= 0){
          e.fireTimer = 2.5;
          let target = null;
          for(const p of this.plants){
            if(p.alive && p.row === e.row && p.x < e.x){
              if(!target || p.x > target.x) target = p;
            }
          }
          if(target){
            target.hp -= 25;
            Particles.burst(target.x, target.y, 6, '#b06bff', 80);
            if(target.hp <= 0){ this.removePlant(target, true); UI.updateHUD(); }
          }
        }
      }

      let blocking = null;
      if(!e.ghost){
        const cellCol = Math.floor((e.x - CONFIG.GRID_X) / CONFIG.CELL_W);
        for(let c = Math.max(0, cellCol - 1); c <= Math.min(CONFIG.COLS - 1, cellCol + 1); c++){
          const pl = this.grid[e.row] && this.grid[e.row][c];
          if(pl && pl.alive){
            const pc = this.cellCenter(c, e.row);
            if(e.x - pc.x < 55 && e.x > pc.x - 20){
              blocking = pl;
              break;
            }
          }
        }
      }

      if(blocking){
        e.state = 'eat';
        e.attackTimer -= dt;
        if(e.attackTimer <= 0){
          e.attackTimer = e.attackRate;
          blocking.hp -= Upgrades.applyResistance(e.damage);
          Audio.sfxEat();
          Particles.burst(blocking.x, blocking.y, 4, '#8a2be2', 60);
          if(blocking.hp <= 0){
            this.removePlant(blocking, true);
            UI.updateHUD();
          }
        }
      } else {
        e.state = 'walk';
        const spd = e.speed * (e.slowTimer > 0 ? 0.45 : 1);
        e.x -= spd * dt;
      }

      if(e.x < CONFIG.GRID_X - 10){
        this.loseGame();
        return;
      }
    }

    for(const e of this.enemies){
      if(e.alive && e.hp <= 0){
        e.alive = false;
        this.energy += e.reward;
        this.score += e.reward;
        this.waveKilled++;
        this.killsThisLevel++;
        this.stats.kills++;
        this.stats.bosses += (e.type === 'boss' || e.type === 'king' || e.type === 'king2' || e.type === 'overlord') ? 1 : 0;
        FloatingTexts.add(e.x, e.y, '+' + e.reward, '#ffe14d');
        Particles.burst(e.x, e.y, 12, '#8a2be2', 140);
        Particles.burst(e.x, e.y, 8, '#39ff14', 120);
        Audio.sfxHit();
        if(e.bomber){
          for(const p of this.plants){
            if(p.alive && p.row === e.row && Math.abs(p.x - e.x) < CONFIG.CELL_W){
              p.hp -= 150;
              if(p.hp <= 0){ this.removePlant(p, true); UI.updateHUD(); }
            }
          }
          Audio.sfxExplode();
          this.shake = 8;
        }
        if(e.split){
          this.spawnEnemy('slime', e.row);
          this.spawnEnemy('slime', e.row);
        }
        if(e.type === 'boss'){
          this.shake = 20;
          this.flash = 0.5;
          Audio.sfxExplode();
          this.score += CONFIG.SCORE_PER_BOSS;
          this.coinsEarned += CONFIG.COINS_PER_BOSS;
          AchievementManager.unlock('boss1');
        }
        if(e.type === 'king' || e.type === 'king2'){
          this.shake = 30;
          this.flash = 0.7;
          Audio.sfxExplode();
          this.score += CONFIG.SCORE_PER_KING;
          this.coinsEarned += CONFIG.COINS_PER_KING;
        }
        if(e.type === 'overlord'){
          this.shake = 40;
          this.flash = 0.9;
          Audio.sfxExplode();
          this.score += CONFIG.SCORE_PER_KING * 2;
          this.coinsEarned += CONFIG.COINS_PER_KING * 2;
        }
        AchievementManager.check('killer', this.stats.kills >= 100);
        AchievementManager.check('killer2', this.stats.kills >= 1000);
        AchievementManager.check('killer3', this.stats.kills >= 10000);
        AchievementManager.check('boss5', this.stats.bosses >= 5);
        AchievementManager.check('boss10', this.stats.bosses >= 10);
        UI.updateHUD();
        UI.updateWaveBar();
      }
    }
    this.enemies = this.enemies.filter(e => e.alive);
  },

  updateProjectiles(dt){
    for(const pr of this.projectiles){
      if(pr.life <= 0) continue;
      pr.x += pr.vx * dt;
      if(pr.vy) pr.y += pr.vy * dt;
      pr.life -= dt;
      for(const e of this.enemies){
        if(!e.alive) continue;
        const hit = pr.type === 'laser'
          ? (e.row === pr.row)
          : (Math.abs(e.y - pr.y) < 30 && Math.abs(e.x - pr.x) < 28);
        if(hit){
          e.hp -= pr.damage;
          e.hitFlash = 0.15;
          if(pr.slow > 0) e.slowTimer = Math.max(e.slowTimer, pr.slow);
          if(pr.burn > 0) e.burnTimer = Math.max(e.burnTimer, pr.burn);
          if(pr.type !== 'laser'){
            pr.life = 0;
            Particles.burst(pr.x, pr.y, 4, pr.type === 'ice' ? '#b06bff' : pr.type === 'fire' ? '#ff9d00' : '#39ff14', 80);
            break;
          }
        }
      }
      if(pr.x > CONFIG.W + 50) pr.life = 0;
    }
    this.projectiles = this.projectiles.filter(p => p.life > 0);
  },

  updateOrbs(dt){
    Orbs.update(dt);
    const collected = [];
    for(const s of Orbs.list){
      if(s.collected && !s.processed){
        s.processed = true;
        const val = Upgrades.applyOrb(s.value);
        this.energy += val;
        this.totalEnergyCollected += val;
        this.saveData.totalEnergyCollected += val;
        Audio.sfxCoin();
        FloatingTexts.add(s.x, s.y, '+' + val, '#ffe14d');
        AchievementManager.check('collector', this.saveData.totalEnergyCollected >= 500);
        AchievementManager.check('collector2', this.saveData.totalEnergyCollected >= 5000);
        AchievementManager.check('collector3', this.saveData.totalEnergyCollected >= 50000);
        UI.updateHUD();
      }
    }
  },

  loseGame(){
    if(this.state !== 'playing') return;
    this.state = 'gameover';
    Audio.sfxGameOver();
    Audio.stopMusic();
    this.shake = 20;
    this.flash = 0.7;
    UI.showGameOver();
  },

  winLevel(){
    if(this.state !== 'playing') return;
    this.state = 'win';
    Audio.sfxWin();
    Audio.stopMusic();
    const cfg = LEVELS[this.currentLevel];
    this.score += CONFIG.SCORE_WIN_BONUS;

    const elapsed = (performance.now() - this.levelStartTime) / 1000;
    AchievementManager.check('speedrun', elapsed < 300);
    AchievementManager.check('perfect', this.damageTakenThisLevel === 0);

    const prevBest = this.saveData.bestScores[this.currentLevel] || 0;
    if(this.score > prevBest){
      this.saveData.bestScores[this.currentLevel] = this.score;
    }
    this.saveData.coins += this.coinsEarned;
    this.stats.levels++;
    this.saveData.totalWaves += this.wave;
    this.saveData.totalKills += this.killsThisLevel;

    if(cfg.unlockNext >= 0 && cfg.unlockNext > this.saveData.unlockedLevels){
      this.saveData.unlockedLevels = cfg.unlockNext;
    }
    AchievementManager.check('level1', this.saveData.unlockedLevels >= 1);
    AchievementManager.check('level5', this.saveData.unlockedLevels >= 5);
    AchievementManager.check('level10', this.saveData.unlockedLevels >= 10);
    AchievementManager.check('level15', this.saveData.unlockedLevels >= 15);
    AchievementManager.check('level20', this.saveData.unlockedLevels >= LEVELS.length - 1);

    Save.save(this.saveData);
    UI.showWin();
  },

  restartLevel(){
    this.startLevel(this.currentLevel);
  },

  pause(){
    if(this.state === 'playing'){
      this.state = 'paused';
      UI.showMessage('ПАУЗА', 9999);
      document.getElementById('btnPause').textContent = '▶';
    } else if(this.state === 'paused'){
      this.state = 'playing';
      document.getElementById('msg').classList.remove('on');
      document.getElementById('btnPause').textContent = '⏸';
    }
  },

  toMenu(){
    this.state = 'menu';
    Audio.stopMusic();
    Audio.startMenuMusic();
    UI.showMainMenu();
  }
};