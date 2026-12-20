/* ============================================================
   PVHarkez — 20 уровней с локациями и диалогами
   ============================================================ */
'use strict';

const LEVELS = [
  {
    id:0, name:'A-01 · ВХОДНОЙ ШЛЮЗ', sector:'A-01',
    desc:'Первое проникновение. Учимся сажать.',
    waves:5, waveDelay:12, startEnergy:150, rowCount:5,
    enemies:['normal'], boss:null,
    location:'Входной шлюз лаборатории',
    music:'ambient',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор A-01. Шлюз на замке. Харкез уже близко — вижу движение в восточном коридоре.'},
      {sp:'ОПЕРАТОР', tx:'Посади Светоцвет для энергии и Стрелка для обороны. Барьер задержит врага у шлюза.'}
    ],
    unlockNext:1
  },
  {
    id:1, name:'B-07 · ЛАБОРАТОРИЯ КРИО', sector:'B-07',
    desc:'Появляются Бегуны. Открывается Криопора.',
    waves:7, waveDelay:11, startEnergy:125, rowCount:5,
    enemies:['normal','fast'], boss:null,
    location:'Криогенная лаборатория',
    music:'ambient',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор B-07. Здесь хранились криогенные образцы. Теперь они мутировали.'},
      {sp:'ОПЕРАТОР', tx:'Криопора замедляет. Используй её против Бегунов — они быстрые.'}
    ],
    unlockNext:2
  },
  {
    id:2, name:'C-13 · ХРАНИЛИЩЕ', sector:'C-13',
    desc:'Танки и Шипохват. Плотные волны.',
    waves:8, waveDelay:11, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank'], boss:null,
    location:'Склад контейнеров',
    music:'ambient',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор C-13. Тут прорвало контейнеры с тяжёлыми мутантами.'},
      {sp:'ОПЕРАТОР', tx:'Танки идут медленно, но их не пробить обычными спорами. Ставь Шипохват и Двойных.'}
    ],
    unlockNext:3
  },
  {
    id:3, name:'D-22 · РЕАКТОР', sector:'D-22',
    desc:'Плазмо-вишня и первый босс.',
    waves:9, waveDelay:10, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter'], boss:'boss',
    location:'Реакторный отсек',
    music:'ambient',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор D-22. Реактор нестабилен. Если Харкез дойдёт — рванёт весь уровень.'},
      {sp:'ОПЕРАТОР', tx:'Плазмо-вишня взрывает 3×3. Держи её на крайний случай. В конце — босс.'}
    ],
    unlockNext:4
  },
  {
    id:4, name:'E-42 · БИО-КУПОЛ', sector:'E-42',
    desc:'Пожиратель и бронированные враги.',
    waves:10, waveDelay:10, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored'], boss:'boss',
    location:'Биологический купол',
    music:'ambient',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор E-42. Био-купол треснул. Бронированные мутанты лезут со всех щелей.'},
      {sp:'ОПЕРАТОР', tx:'Пожиратель съедает врага целиком — но жуёт долго. Ставь его в узком месте.'}
    ],
    unlockNext:5
  },
  {
    id:5, name:'F-55 · ОГНЕВОЙ ОТСЕК', sector:'F-55',
    desc:'Огнецвет и Призраки.',
    waves:11, waveDelay:9, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost'], boss:'boss',
    location:'Огневой полигон',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор F-55. Здесь испытывали огнемёты. Теперь они в руках Харкез.'},
      {sp:'ОПЕРАТОР', tx:'Призраки проходят сквозь растения. Ставь Огнецвет — он жжёт их издалека.'}
    ],
    unlockNext:6
  },
  {
    id:6, name:'G-71 · МАГНИТНАЯ ШАХТА', sector:'G-71',
    desc:'Магнит и Бомберы.',
    waves:12, waveDelay:9, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber'], boss:'boss',
    location:'Магнитная шахта',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор G-71. Магнитные поля искажают связь. Бомберы взрываются при смерти.'},
      {sp:'ОПЕРАТОР', tx:'Магнит притягивает энергию — ставь его рядом с боем. Осторожно с Бомберами.'}
    ],
    unlockNext:7
  },
  {
    id:7, name:'H-88 · ЛАЗЕРНЫЙ ЗАЛ', sector:'H-88',
    desc:'Лазер и плотные волны.',
    waves:13, waveDelay:9, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber'], boss:'boss',
    location:'Лазерный зал',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор H-88. Лазерные турели разряжены, но у нас есть свой Лазер.'},
      {sp:'ОПЕРАТОР', tx:'Лазер бьёт по всему ряду. Ставь его за Барьером — он долго перезаряжается.'}
    ],
    unlockNext:8
  },
  {
    id:8, name:'I-93 · КОНТЕЙНЕРЫ', sector:'I-93',
    desc:'Гриб-скунс и Гатлинг.',
    waves:14, waveDelay:8, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber'], boss:'boss',
    location:'Хранилище контейнеров',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор I-93. Контейнеры с биомассой открыты. Воздух заражён.'},
      {sp:'ОПЕРАТОР', tx:'Гриб-скунс бьёт сразу в три ряда. Гатлинг — быстрая очередь.'}
    ],
    unlockNext:9
  },
  {
    id:9, name:'J-11 · КУПОЛ СМЕРТИ', sector:'J-11',
    desc:'Появляются Мутанты.',
    waves:15, waveDelay:8, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant'], boss:'boss',
    location:'Купол смерти',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор J-11. Купол смерти. Мутанты раздуты и сильны.'},
      {sp:'ОПЕРАТОР', tx:'Используй Огнецвет и Гатлинг. Мутанты медленные, но живучие.'}
    ],
    unlockNext:10
  },
  {
    id:10, name:'K-27 · ПОДЗЕМЕЛЬЕ', sector:'K-27',
    desc:'Ползуны и Близнец.',
    waves:15, waveDelay:8, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler'], boss:'boss',
    location:'Подземные туннели',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор K-27. Подземелье. Ползуны быстрые — ставь Криопору.'},
      {sp:'ОПЕРАТОР', tx:'Близнец даёт два ствола сразу. Отличная замена Двойному.'}
    ],
    unlockNext:11
  },
  {
    id:11, name:'L-39 · ЛЕДНИК', sector:'L-39',
    desc:'Громилы и Ледяной кристалл.',
    waves:16, waveDelay:8, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute'], boss:'boss',
    location:'Ледник',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор L-39. Ледник. Громилы сильны, но медленные.'},
      {sp:'ОПЕРАТОР', tx:'Ледяной кристалл замедляет сильнее Криопоры. Ставь его перед Громилами.'}
    ],
    unlockNext:12
  },
  {
    id:12, name:'M-51 · ГНЕЗДО', sector:'M-51',
    desc:'Слизь и Венерина мухоловка.',
    waves:16, waveDelay:8, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute','slime'], boss:'boss',
    location:'Гнездо мутантов',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор M-51. Гнездо мутантов. Слизь делится при смерти.'},
      {sp:'ОПЕРАТОР', tx:'Венерина мухоловка кусает больно. Используй её против крупных врагов.'}
    ],
    unlockNext:13
  },
  {
    id:13, name:'N-64 · КОСТНИЦА', sector:'N-64',
    desc:'Черепа и Кактус.',
    waves:17, waveDelay:7, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute','slime','skull'], boss:'boss',
    location:'Костница',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор N-64. Костница. Черепа хрупкие, но их много.'},
      {sp:'ОПЕРАТОР', tx:'Кактус стреляет шипами. Отличная замена Стрелку.'}
    ],
    unlockNext:14
  },
  {
    id:14, name:'O-77 · ТЕНЕВОЙ ЗАЛ', sector:'O-77',
    desc:'Тени и Цветение.',
    waves:17, waveDelay:7, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute','slime','skull','wraith'], boss:'boss',
    location:'Теневой зал',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор O-77. Тени проходят сквозь растения, как призраки, но быстрее.'},
      {sp:'ОПЕРАТОР', tx:'Цветение даёт больше энергии. Поставь его рядом с боем.'}
    ],
    unlockNext:15
  },
  {
    id:15, name:'P-83 · ХИМИЧЕСКАЯ ЛАБОРАТОРИЯ', sector:'P-83',
    desc:'Токсики и Уголёк.',
    waves:18, waveDelay:7, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute','slime','skull','wraith','toxic'], boss:'boss',
    location:'Химическая лаборатория',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор P-83. Токсики отравляют растения. Используй Уголёк — он жжёт.'},
      {sp:'ОПЕРАТОР', tx:'Уголёк наносит мощный поджиг. Но он дорогой.'}
    ],
    unlockNext:16
  },
  {
    id:16, name:'Q-90 · АРСЕНАЛ', sector:'Q-90',
    desc:'Гиганты и Гриб-охранник.',
    waves:18, waveDelay:7, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute','slime','skull','wraith','toxic','giant'], boss:'boss',
    location:'Арсенал',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор Q-90. Арсенал. Гиганты — ходячие крепости.'},
      {sp:'ОПЕРАТОР', tx:'Гриб-охранник дешёвый и эффективный. Массовка решает.'}
    ],
    unlockNext:17
  },
  {
    id:17, name:'R-95 · БРОНЕЗАЛ', sector:'R-95',
    desc:'Бронированные волны и Высокий барьер.',
    waves:19, waveDelay:7, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute','slime','skull','wraith','toxic','giant','armored'], boss:'boss',
    location:'Бронезал',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор R-95. Бронезал. Бронированные идут плотно.'},
      {sp:'ОПЕРАТОР', tx:'Высокий барьер — сверхпрочный. Ставь его перед пушками.'}
    ],
    unlockNext:18
  },
  {
    id:18, name:'S-97 · ГЕНЕРАТОРНАЯ', sector:'S-97',
    desc:'Магнит-пушка и Тернии.',
    waves:19, waveDelay:7, startEnergy:100, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute','slime','skull','wraith','toxic','giant'], boss:'boss',
    location:'Генераторная',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор S-97. Генераторная. Магнит-пушка отбрасывает врагов.'},
      {sp:'ОПЕРАТОР', tx:'Тернии наносят сильный урон. Ставь их в узких местах.'}
    ],
    unlockNext:19
  },
  {
    id:19, name:'X-99 · ЯДРО', sector:'X-99',
    desc:'Финальный босс — Владыка Харкез.',
    waves:20, waveDelay:7, startEnergy:150, rowCount:5,
    enemies:['normal','fast','tank','spitter','armored','ghost','bomber','mutant','crawler','brute','slime','skull','wraith','toxic','giant'],
    boss:'overlord',
    location:'Ядро лаборатории',
    music:'intense',
    intro:[
      {sp:'ОПЕРАТОР', tx:'Сектор X-99. Ядро лаборатории. Здесь сидит Владыка Харкез.'},
      {sp:'ОПЕРАТОР', tx:'Это финальная битва. Всё, что у тебя есть — в бой. Не дай ему дойти до шлюза.'}
    ],
    unlockNext:-1
  }
];