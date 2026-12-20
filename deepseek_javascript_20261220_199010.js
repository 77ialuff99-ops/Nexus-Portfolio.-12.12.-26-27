/* ============================================================
   PVHarkez — 30 растений
   ============================================================ */
'use strict';

const PLANT_TYPES = {
  sunflower: {
    name:'Светоцвет', cost:50, hp:300, cooldown:6.0, recharge:7.5,
    sprite:'sunflower', damage:0, range:0, projectiles:1, projectileType:null,
    desc:'Вырабатывает энергию.', unlockLevel:0, category:'support'
  },
  peashooter: {
    name:'Стрелок', cost:100, hp:300, cooldown:1.4, recharge:7.5,
    sprite:'peashooter', damage:20, range:999, projectiles:1, projectileType:'pea',
    desc:'Стреляет спорами.', unlockLevel:0, category:'shooter'
  },
  wallnut: {
    name:'Барьер', cost:50, hp:1200, cooldown:0, recharge:15,
    sprite:'wallnut', damage:0, range:0, projectiles:0, projectileType:null,
    desc:'Прочный блок.', unlockLevel:0, category:'defense'
  },
  icepea: {
    name:'Криопора', cost:175, hp:300, cooldown:1.6, recharge:7.5,
    sprite:'icepea', damage:25, range:999, projectiles:1, projectileType:'ice',
    slow:2.0, desc:'Замедляет врагов.', unlockLevel:1, category:'shooter'
  },
  repeater: {
    name:'Двойной', cost:200, hp:300, cooldown:1.3, recharge:10,
    sprite:'repeater', damage:20, range:999, projectiles:2, projectileType:'pea',
    desc:'Двойной выстрел.', unlockLevel:2, category:'shooter'
  },
  spikeweed: {
    name:'Шипохват', cost:100, hp:100, cooldown:0, recharge:10,
    sprite:'spikeweed', damage:10, range:60, aoe:true, damageInterval:0.5,
    desc:'Урон по площади.', unlockLevel:2, category:'ground'
  },
  cherry: {
    name:'Плазмо-вишня', cost:150, hp:100, cooldown:0, recharge:20,
    sprite:'cherry', damage:900, range:180, explosive:true, fuse:1.0,
    desc:'Взрыв 3×3.', unlockLevel:3, category:'explosive'
  },
  chomper: {
    name:'Пожиратель', cost:150, hp:400, cooldown:8.0, recharge:12,
    sprite:'chomper', damage:9999, range:70, devour:true,
    desc:'Съедает врага целиком.', unlockLevel:4, category:'melee'
  },
  torch: {
    name:'Огнецвет', cost:175, hp:300, cooldown:1.8, recharge:9,
    sprite:'torch', damage:30, range:999, projectiles:1, projectileType:'fire',
    burn:2.0, desc:'Огненные снаряды, поджиг.', unlockLevel:5, category:'shooter'
  },
  magnet: {
    name:'Магнит', cost:125, hp:300, cooldown:0, recharge:12,
    sprite:'magnet', damage:0, range:200, magnet:true,
    desc:'Притягивает энергию.', unlockLevel:6, category:'support'
  },
  laser: {
    name:'Лазер', cost:250, hp:300, cooldown:2.5, recharge:14,
    sprite:'laser', damage:60, range:999, projectiles:1, projectileType:'laser',
    pierce:true, desc:'Мощный луч по ряду.', unlockLevel:7, category:'shooter'
  },
  mushroom: {
    name:'Гриб-скунс', cost:75, hp:300, cooldown:1.8, recharge:8,
    sprite:'mushroom', damage:12, range:999, projectiles:3, projectileType:'spore',
    spread:true, desc:'Стреляет в 3 ряда.', unlockLevel:8, category:'shooter'
  },
  gatling: {
    name:'Гатлинг', cost:300, hp:400, cooldown:0.9, recharge:16,
    sprite:'gatling', damage:15, range:999, projectiles:3, projectileType:'pea',
    desc:'Быстрая очередь.', unlockLevel:9, category:'shooter'
  },
  twin: {
    name:'Близнец', cost:225, hp:300, cooldown:1.4, recharge:10,
    sprite:'twin', damage:20, range:999, projectiles:2, projectileType:'pea',
    desc:'Два ствола сразу.', unlockLevel:10, category:'shooter'
  },
  frost: {
    name:'Ледяной кристалл', cost:200, hp:400, cooldown:2.0, recharge:12,
    sprite:'frost', damage:30, range:999, projectiles:1, projectileType:'ice',
    slow:3.0, desc:'Сильное замедление.', unlockLevel:11, category:'shooter'
  },
  vine: {
    name:'Лоза', cost:125, hp:200, cooldown:1.2, recharge:9,
    sprite:'vine', damage:15, range:180, projectiles:1, projectileType:'vine',
    desc:'Бьёт по 3 клетки вперёд.', unlockLevel:12, category:'shooter'
  },
  venus: {
    name:'Венерина мухоловка', cost:175, hp:500, cooldown:5.0, recharge:12,
    sprite:'venus', damage:300, range:90, devour:true,
    desc:'Мощный укус.', unlockLevel:13, category:'melee'
  },
  cactus: {
    name:'Кактус', cost:125, hp:350, cooldown:1.6, recharge:9,
    sprite:'cactus', damage:25, range:999, projectiles:1, projectileType:'spike',
    desc:'Стреляет шипами.', unlockLevel:14, category:'shooter'
  },
  bloom: {
    name:'Цветение', cost:200, hp:250, cooldown:8.0, recharge:14,
    sprite:'bloom', damage:0, range:0, generate:true, generateValue:50,
    desc:'Даёт больше энергии.', unlockLevel:15, category:'support'
  },
  ember: {
    name:'Уголёк', cost:225, hp:300, cooldown:1.6, recharge:11,
    sprite:'ember', damage:40, range:999, projectiles:1, projectileType:'fire',
    burn:3.0, desc:'Мощный поджиг.', unlockLevel:16, category:'shooter'
  },
  shroom: {
    name:'Гриб-охранник', cost:100, hp:400, cooldown:2.0, recharge:10,
    sprite:'shroom', damage:18, range:999, projectiles:1, projectileType:'spore',
    desc:'Дешёвый стрелок.', unlockLevel:17, category:'shooter'
  },
  tallnut: {
    name:'Высокий барьер', cost:125, hp:2400, cooldown:0, recharge:20,
    sprite:'tallnut', damage:0, range:0, projectiles:0, projectileType:null,
    desc:'Сверхпрочный блок.', unlockLevel:18, category:'defense'
  },
  magnetplant: {
    name:'Магнит-пушка', cost:200, hp:300, cooldown:2.5, recharge:14,
    sprite:'magnetplant', damage:35, range:999, projectiles:1, projectileType:'magnet',
    desc:'Отбрасывает врагов.', unlockLevel:19, category:'shooter'
  },
  gas: {
    name:'Газовый гриб', cost:150, hp:300, cooldown:3.0, recharge:13,
    sprite:'gas', damage:20, range:180, aoe:true, damageInterval:1.0,
    desc:'Облако газа 3×3.', unlockLevel:20, category:'ground'
  },
  thorns: {
    name:'Тернии', cost:150, hp:150, cooldown:0, recharge:12,
    sprite:'thorns', damage:20, range:80, aoe:true, damageInterval:0.4,
    desc:'Сильные шипы.', unlockLevel:21, category:'ground'
  },
  coil: {
    name:'Катушка', cost:250, hp:350, cooldown:2.0, recharge:15,
    sprite:'coil', damage:45, range:999, projectiles:2, projectileType:'lightning',
    desc:'Двойная молния.', unlockLevel:22, category:'shooter'
  },
  nuke: {
    name:'Ядерная вишня', cost:300, hp:150, cooldown:0, recharge:30,
    sprite:'nuke', damage:2000, range:240, explosive:true, fuse:1.2,
    desc:'Огромный взрыв 5×5.', unlockLevel:23, category:'explosive'
  },
  tree: {
    name:'Древо жизни', cost:225, hp:800, cooldown:0, recharge:18,
    sprite:'tree', damage:0, range:0, aura:true, auraRadius:120,
    desc:'Лечит растения рядом.', unlockLevel:24, category:'support'
  },
  wallnut2: {
    name:'Бронебарьер', cost:175, hp:3000, cooldown:0, recharge:22,
    sprite:'wallnut2', damage:0, range:0, projectiles:0, projectileType:null,
    desc:'Максимальная защита.', unlockLevel:25, category:'defense'
  },
  spike2: {
    name:'Супер-шипы', cost:200, hp:200, cooldown:0, recharge:14,
    sprite:'spike2', damage:30, range:90, aoe:true, damageInterval:0.35,
    desc:'Максимальный урон по площади.', unlockLevel:26, category:'ground'
  },
  firewall: {
    name:'Огненная стена', cost:275, hp:400, cooldown:2.5, recharge:16,
    sprite:'firewall', damage:50, range:999, projectiles:1, projectileType:'fire',
    burn:4.0, desc:'Мощное пламя.', unlockLevel:27, category:'shooter'
  },
  beacon: {
    name:'Маяк', cost:150, hp:300, cooldown:0, recharge:15,
    sprite:'beacon', damage:0, range:0, reveal:true,
    desc:'Подсвечивает врагов.', unlockLevel:28, category:'support'
  }
};