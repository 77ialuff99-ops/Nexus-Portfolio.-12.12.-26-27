/* ============================================================
   PVHarkez — ввод (мышь, тач, клавиатура)
   ============================================================ */
'use strict';

const Input = {
  screenToCanvas(evt){
    const cv = document.getElementById('cv');
    const rect = cv.getBoundingClientRect();
    const sx = cv.width / rect.width;
    const sy = cv.height / rect.height;
    return {
      x: (evt.clientX - rect.left) * sx,
      y: (evt.clientY - rect.top) * sy
    };
  },

  bind(){
    const cv = document.getElementById('cv');

    cv.addEventListener('mousemove', evt => {
      const p = this.screenToCanvas(evt);
      const col = Math.floor((p.x - CONFIG.GRID_X) / CONFIG.CELL_W);
      const row = Math.floor((p.y - CONFIG.GRID_Y) / CONFIG.CELL_H);
      if(col >= 0 && col < CONFIG.COLS && row >= 0 && row < CONFIG.ROWS){
        Game.hoverCol = col;
        Game.hoverRow = row;
      } else {
        Game.hoverCol = -1;
        Game.hoverRow = -1;
      }
    });

    cv.addEventListener('mousedown', evt => this.handleClick(evt));
    cv.addEventListener('contextmenu', e => e.preventDefault());

    cv.addEventListener('touchstart', evt => {
      if(Game.state !== 'playing' || Dialog.active) return;
      evt.preventDefault();
      Audio.resume();
      const t = evt.touches[0];
      cv.dispatchEvent(new MouseEvent('mousedown', {
        clientX: t.clientX, clientY: t.clientY, button: 0, bubbles: true
      }));
    }, { passive: false });

    window.addEventListener('keydown', evt => this.handleKey(evt));
  },

  handleClick(evt){
    if(Game.state !== 'playing' || Dialog.active) return;
    Audio.resume();

    if(evt.button === 2){
      Game.selected = null;
      Game.shovel = false;
      document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
      const sh = document.getElementById('shovel');
      if(sh) sh.classList.remove('active');
      UI.updateCards();
      return;
    }

    const p = this.screenToCanvas(evt);

    // Сбор энергии
    const orb = Orbs.collectAt(p.x, p.y);
    if(orb){
      Audio.sfxCoin();
      FloatingTexts.add(orb.x, orb.y, '+' + orb.value, '#ffe14d');
      return;
    }

    const col = Math.floor((p.x - CONFIG.GRID_X) / CONFIG.CELL_W);
    const row = Math.floor((p.y - CONFIG.GRID_Y) / CONFIG.CELL_H);
    if(col < 0 || col >= CONFIG.COLS || row < 0 || row >= CONFIG.ROWS) return;

    if(Game.shovel){
      const plant = Game.grid[row][col];
      if(plant){
        Game.removePlant(plant);
        Game.shovel = false;
        const sh = document.getElementById('shovel');
        if(sh) sh.classList.remove('active');
        UI.updateHUD();
      }
      return;
    }

    if(Game.selected){
      if(Game.placePlant(col, row, Game.selected)){
        const def = PLANT_TYPES[Game.selected];
        if(Game.energy < def.cost || Game.cardCooldowns[Game.selected] > 0){
          Game.selected = null;
          document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
        }
        UI.updateCards();
      }
      return;
    }
  },

  handleKey(evt){
    if(Dialog.active){
      if(evt.code === 'Space' || evt.code === 'Enter'){
        evt.preventDefault();
        Dialog.next();
      }
      return;
    }
    if(evt.code === 'Escape'){
      Game.selected = null;
      Game.shovel = false;
      document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
      const sh = document.getElementById('shovel');
      if(sh) sh.classList.remove('active');
      UI.updateCards();
    }
    if(evt.code === 'Space'){
      evt.preventDefault();
      if(Game.state === 'playing' && !Game.waveActive) Game.startWave();
    }
    if(evt.code === 'KeyM') UI.toggleMusic();
    if(evt.code === 'KeyP') Game.pause();

    const digit = evt.code.match(/^Digit(\d)$/);
    if(digit && Game.state === 'playing'){
      const idx = parseInt(digit[1]) - 1;
      const keys = Object.keys(PLANT_TYPES).filter(k => Game.isPlantUnlocked(k));
      if(keys[idx]){
        const key = keys[idx];
        const def = PLANT_TYPES[key];
        if(Game.cardCooldowns[key] > 0 || Game.energy < def.cost){
          Audio.sfxHit();
          return;
        }
        Game.shovel = false;
        const sh = document.getElementById('shovel');
        if(sh) sh.classList.remove('active');
        Game.selected = key;
        UI.updateCards();
      }
    }
  }
};