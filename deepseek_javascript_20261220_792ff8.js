/* ============================================================
   PVHarkez — сохранения (localStorage)
   ============================================================ */
'use strict';

const Save = {
  key: CONFIG.SAVE_KEY,

  defaults(){
    return {
      unlockedLevels: 0,
      achievements: [],
      totalEnergyCollected: 0,
      coins: 0,
      upgrades: {},
      bestScores: {},
      totalWaves: 0,
      totalKills: 0,
      totalBosses: 0,
      totalLevels: 0,
      settings: {
        musicOn: true,
        sfxOn: true
      }
    };
  },

  load(){
    try {
      const raw = localStorage.getItem(this.key);
      if(!raw) return null;
      const data = JSON.parse(raw);
      return Object.assign({}, this.defaults(), data);
    } catch(e){
      return null;
    }
  },

  save(data){
    try {
      localStorage.setItem(this.key, JSON.stringify(data));
      return true;
    } catch(e){
      return false;
    }
  },

  clear(){
    try {
      localStorage.removeItem(this.key);
    } catch(e) {}
  }
};