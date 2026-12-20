/* ============================================================
   PVHarkez — HUD, карточки, сообщения, оверлеи победы/поражения
   ============================================================ */
'use strict';

const UI = {
  buildCards(){
    const seedbar = document.getElementById('seedbar');
    seedbar.innerHTML = '';
    const order = Object.keys(PLANT_TYPES).sort((a, b) => PLANT_TYPES[a].cost - PLANT_TYPES[b].cost);
    order.forEach(key => {
      const def = PLANT_TYPES[key];
      if(!Game.isPlantUnlocked(key)) return;
      const card = document.createElement('div');
      card.className = 'card';
      card.dataset.type = key;
      card.innerHTML = `
        <span class="ico p-${def.sprite}"></span>
        <span class="nm">${def.name}</span>
        <span class="cost">◆ ${def.cost}</span>
        <span class="cd"></span>
      `;
      card.addEventListener('click', () => {
        if(Game.state !== 'playing') return;
        Game.shovel = false;
        const sh = document.getElementById('shovel');
        if(sh) sh.classList.remove('active');
        if(Game.selected === key){
          Game.selected = null;
          card.classList.remove('selected');
        } else if(Game.cardCooldowns[key] > 0 || Game.energy < def.cost){
          Audio.sfxHit();
          return;
        } else {
          document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
          Game.selected = key;
          card.classList.add('selected');
          Audio.sfxSelect();
        }
        UI.updateCards();
      });
      seedbar.appendChild(card);
    });

    const shovel = document.createElement('div');
    shovel.id = 'shovel';
    shovel.innerHTML = `<span class="ico"></span><span class="nm">УБРАТЬ</span>`;
    shovel.addEventListener('click', () => {
      if(Game.state !== 'playing') return;
      Game.selected = null;
      document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
      Game.shovel = !Game.shovel;
      shovel.classList.toggle('active', Game.shovel);
      Audio.sfxSelect();
    });
    seedbar.appendChild(shovel);
  },

  updateCards(){
    document.querySelectorAll('.card').forEach(card => {
      const key = card.dataset.type;
      const def = PLANT_TYPES[key];
      const cdVal = Game.cardCooldowns[key] || 0;
      const cd = card.querySelector('.cd');
      if(cdVal > 0){
        const recharge = Upgrades.applyRecharge(def.recharge);
        cd.style.transform = `scaleY(${cdVal / recharge})`;
      } else {
        cd.style.transform = 'scaleY(0)';
      }
      card.classList.toggle('disabled', cdVal > 0 || Game.energy < def.cost);
      card.classList.toggle('selected', Game.selected === key);
    });
  },

  updateHUD(){
    document.getElementById('energy').textContent = Math.floor(Game.energy);
    document.getElementById('wave').textContent = Game.wave;
    document.getElementById('plants').textContent = Game.plants.filter(p => p.alive).length;
    document.getElementById('sector').textContent = Game.sectorName;
    document.getElementById('score').textContent = Game.score;
    document.getElementById('coins').textContent = Game.saveData.coins;
    this.updateCards();
  },

  updateWaveBar(){
    const fill = document.getElementById('wavefill');
    const warn = document.getElementById('wavewarn');
    const cfg = LEVELS[Game.currentLevel];
    if(!Game.waveActive){
      fill.style.width = '0%';
      warn.textContent = Game.wave > 0 ? 'СЛЕДУЮЩАЯ ВОЛНА' : 'ГОТОВНОСТЬ';
      return;
    }
    const p = Game.waveTotal > 0 ? (Game.waveKilled / Game.waveTotal) : 0;
    fill.style.width = (p * 100) + '%';
    warn.textContent = `ВОЛНА ${Game.wave}/${cfg.waves} · ${Game.waveKilled}/${Game.waveTotal}`;
  },

  updateAchievements(){
    AchievementManager.updateUI();
  },

  showMessage(text, duration = 2){
    const el = document.getElementById('msg');
    el.textContent = text;
    el.classList.add('on');
    if(Game.msgTimer) clearTimeout(Game.msgTimer);
    Game.msgTimer = setTimeout(() => el.classList.remove('on'), duration * 1000);
  },

  toggleMusic(){
    Game.saveData.settings.musicOn = !Game.saveData.settings.musicOn;
    Audio.setMusicOn(Game.saveData.settings.musicOn);
    document.getElementById('btnMusic').classList.toggle('off', !Game.saveData.settings.musicOn);
    Save.save(Game.saveData);
  },

  toggleSfx(){
    Game.saveData.settings.sfxOn = !Game.saveData.settings.sfxOn;
    Audio.setSfxOn(Game.saveData.settings.sfxOn);
    document.getElementById('btnSfx').classList.toggle('off', !Game.saveData.settings.sfxOn);
    Save.save(Game.saveData);
  },

  showGameOver(){
    const ov = document.getElementById('overlay');
    ov.classList.remove('hide');
    ov.innerHTML = `
      <h1 style="color:#ff4444">СИСТЕМА ВЗЛОМАНА</h1>
      <h2>Харкез проник в шлюз</h2>
      <div class="sub">// СЕКТОР ${Game.sectorName} · ВОЛНА ${Game.wave} //</div>
      <div class="desc">Лаборатория потеряна. Но протокол можно перезапустить.</div>
      <div style="display:flex; gap:.6em; flex-wrap:wrap; justify-content:center;">
        <button class="btn red" id="btnRetry">ПЕРЕЗАПУСК</button>
        <button class="btn small" id="btnBackMenu">В МЕНЮ</button>
      </div>
    `;
    document.getElementById('btnRetry').addEventListener('click', () => {
      ov.classList.add('hide');
      Audio.startMusic();
      Game.restartLevel();
    });
    document.getElementById('btnBackMenu').addEventListener('click', () => {
      Game.state = 'menu';
      Audio.startMenuMusic();
      UI.showMainMenu();
    });
  },

  showWin(){
    const cfg = LEVELS[Game.currentLevel];
    const last = Game.currentLevel >= LEVELS.length - 1;
    setTimeout(() => {
      const ov = document.getElementById('overlay');
      ov.classList.remove('hide');
      ov.innerHTML = `
        <h1 style="color:var(--green)">СЕКТОР ЗАЧИЩЕН</h1>
        <h2>${cfg.name}</h2>
        <div class="sub">// ОЧКИ: ${Game.score} · ВОЛН: ${cfg.waves} · МОНЕТ: ♦ ${Game.coinsEarned} //</div>
        <div class="desc">${last
          ? 'Ты прошёл всю лабораторию. Владыка Харкез повержен. Апокалипсис отступил.'
          : 'Сектор очищен. Следующий уровень разблокирован.'}</div>
        <div style="display:flex; gap:.6em; flex-wrap:wrap; justify-content:center;">
          ${!last ? '<button class="btn" id="btnNext">СЛЕДУЮЩИЙ СЕКТОР</button>' : ''}
          <button class="btn purple" id="btnRetry">ПОВТОРИТЬ</button>
          <button class="btn small" id="btnBackMenu">В МЕНЮ</button>
        </div>
      `;
      const nextBtn = document.getElementById('btnNext');
      if(nextBtn) nextBtn.addEventListener('click', () => {
        ov.classList.add('hide');
        Audio.startMusic();
        Game.startLevel(Game.currentLevel + 1);
      });
      document.getElementById('btnRetry').addEventListener('click', () => {
        ov.classList.add('hide');
        Audio.startMusic();
        Game.restartLevel();
      });
      document.getElementById('btnBackMenu').addEventListener('click', () => {
        Game.state = 'menu';
        Audio.startMenuMusic();
        UI.showMainMenu();
      });
    }, 2500);
  },

  showMainMenu(){
    Menu.showMain();
  }
};