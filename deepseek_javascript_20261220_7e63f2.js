/* ============================================================
   PVHarkez — 18 врагов
   ============================================================ */
'use strict';

const ENEMY_TYPES = {
  normal: {
    name:'Заражённый', hp:200, speed:14, damage:20, attackRate:1.0,
    reward:10, sprite:'normal', desc:'Обычный заражённый.',
    size:90, ability:null
  },
  fast: {
    name:'Бегун', hp:140, speed:28, damage:15, attackRate:0.8,
    reward:15, sprite:'fast', desc:'Быстрый, но хрупкий.',
    size:90, ability:null
  },
  tank: {
    name:'Танк', hp:700, speed:9, damage:35, attackRate:1.2,
    reward:25, sprite:'tank', desc:'Толстая броня.',
    size:110, ability:null
  },
  boss: {
    name:'Харкез-босс', hp:2600, speed:7, damage:80, attackRate:1.4,
    reward:100, sprite:'boss', desc:'Босс сектора.',
    size:130, ability:null
  },
  spitter: {
    name:'Плевун', hp:180, speed:13, damage:15, attackRate:1.1,
    reward:20, sprite:'spitter', desc:'Плюётся кислотой.',
    size:90, ability:'spit'
  },
  armored: {
    name:'Бронированный', hp:500, speed:10, damage:30, attackRate:1.3,
    reward:30, sprite:'armored', desc:'Броня спереди.',
    size:110, ability:'armor'
  },
  ghost: {
    name:'Призрак', hp:120, speed:22, damage:18, attackRate:0.9,
    reward:18, sprite:'ghost', desc:'Проходит сквозь растения.',
    size:85, ability:'ghost'
  },
  bomber: {
    name:'Бомбер', hp:150, speed:16, damage:40, attackRate:1.0,
    reward:22, sprite:'bomber', desc:'Взрывается при смерти.',
    size:90, ability:'bomb'
  },
  king: {
    name:'Король Харкез', hp:5000, speed:5, damage:120, attackRate:1.6,
    reward:250, sprite:'king', desc:'Финальный босс.',
    size:150, ability:null
  },
  mutant: {
    name:'Мутант', hp:350, speed:12, damage:25, attackRate:1.1,
    reward:25, sprite:'mutant', desc:'Раздутый мутант.',
    size:100, ability:null
  },
  crawler: {
    name:'Ползун', hp:180, speed:32, damage:12, attackRate:0.7,
    reward:18, sprite:'crawler', desc:'Очень быстрый.',
    size:80, ability:null
  },
  brute: {
    name:'Громила', hp:900, speed:8, damage:45, attackRate:1.5,
    reward:40, sprite:'brute', desc:'Огромный и сильный.',
    size:120, ability:null
  },
  slime: {
    name:'Слизь', hp:250, speed:10, damage:15, attackRate:1.0,
    reward:20, sprite:'slime', desc:'Делится при смерти.',
    size:95, ability:'split'
  },
  skull: {
    name:'Череп', hp:100, speed:20, damage:10, attackRate:0.8,
    reward:12, sprite:'skull', desc:'Хрупкий, но многочисленный.',
    size:80, ability:null
  },
  wraith: {
    name:'Тень', hp:200, speed:24, damage:22, attackRate:1.0,
    reward:28, sprite:'wraith', desc:'Быстрый призрак.',
    size:90, ability:'ghost'
  },
  toxic: {
    name:'Токсик', hp:300, speed:12, damage:20, attackRate:1.2,
    reward:30, sprite:'toxic', desc:'Отравляет растения.',
    size:100, ability:'poison'
  },
  giant: {
    name:'Гигант', hp:1500, speed:6, damage:60, attackRate:1.6,
    reward:70, sprite:'giant', desc:'Ходячая крепость.',
    size:140, ability:null
  },
  king2: {
    name:'Король II', hp:8000, speed:4, damage:150, attackRate:1.8,
    reward:400, sprite:'king2', desc:'Усиленный король.',
    size:160, ability:null
  },
  overlord: {
    name:'Владыка', hp:12000, speed:3, damage:200, attackRate:2.0,
    reward:800, sprite:'overlord', desc:'Финальный владыка.',
    size:180, ability:null
  }
};