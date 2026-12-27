import type { Scene } from '../lib/scenes'

/** Drawn for this app. Objects are listed from back to front. */

const INK = '#43352b'
const line = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const thin = { ...line, strokeWidth: 1.1 } as const
const STEEL = '#c3ced6'
const WOOD = '#c98f55'
const CABINET = '#7fa99b'

const backdrop = (
  <>
    <rect width="360" height="246" fill="#f8ead2" />
    <rect x="92" y="112" width="268" height="50" fill="#e6efe9" />
    <path d="M92 128.5h268M92 145h268M114 112v50M136 112v50M158 112v50M180 112v50M202 112v50M224 112v50M246 112v50M268 112v50M290 112v50M312 112v50M334 112v50" stroke="#cddbd3" fill="none" />
    <rect y="240" width="360" height="160" fill="#e6c9a4" />
    <path d="M0 268h360M0 304h360M0 350h360M60 240v28M210 240v28M130 268v36M290 268v36M40 304v46M240 304v46M120 350v50M310 350v50" stroke="#d3b189" fill="none" />
    <rect x="94" y="164" width="260" height="80" fill="#6d9789" {...line} />
    <rect x="90" y="156" width="268" height="9" rx="2" fill="#ead8bd" {...line} />
  </>
)

export const kitchen: Scene = {
  id: 'kitchen',
  title: 'Κουζίνα',
  about: 'кухня',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'το ψυγείο', 'η καρέκλα', 'το πιρούνι', 'η λάμπα', 'το παράθυρο',
    'ο φούρνος', 'το ποτήρι', 'η βρύση', 'το τραπέζι', 'το ρολόι',
    'το μαχαίρι', 'ο κάδος', 'η κατσαρόλα', 'το ράφι', 'το πιάτο',
    'η κουρτίνα', 'το μπουκάλι', 'ο νεροχύτης', 'το συρτάρι', 'το φλιτζάνι',
    'το τηγάνι', 'το ντουλάπι', 'το κουτάλι',
  ],
  objects: [
    {
      word: 'το ψυγείο',
      box: [9, 78, 76, 172],
      hits: [[4, 74, 86, 180]],
      art: (
        <>
          <path d="M17 246v5M77 246v5" {...line} strokeWidth="5" />
          <rect x="10" y="79" width="74" height="168" rx="8" fill="#dcebf2" {...line} />
          <path d="M72 80h4a7 7 0 0 1 7 7v152a7 7 0 0 1-7 7h-4z" fill="#bfd5e0" />
          <path d="M10 134h74" {...line} />
          <path d="M20 108v16M20 146v34" {...line} stroke="#7f96a3" strokeWidth="4.5" />
          <rect x="40" y="150" width="17" height="20" fill="#fff" {...thin} />
          <circle cx="48.5" cy="150" r="3" fill="#d9573f" />
          <path d="M44 159h9M44 164h6" {...thin} strokeWidth=".8" />
        </>
      ),
    },
    {
      word: 'η λάμπα',
      box: [21, 0, 56, 65],
      hits: [[12, 0, 74, 72]],
      accept: ['το φωτιστικό', 'το φως'],
      art: (
        <>
          <path d="M49 0v28" {...line} />
          <circle cx="49" cy="55" r="9" fill="#ffe27a" {...line} />
          <path d="M42 27h14l20 28H22z" fill="#e2703a" {...line} />
          <path d="M43 32 30 51" stroke="#f3a176" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το παράθυρο',
      box: [122, 20, 114, 92],
      hits: [[122, 12, 114, 100]],
      art: (
        <>
          <rect x="124" y="22" width="110" height="82" rx="2" fill="#fff" {...line} />
          <rect x="131" y="29" width="96" height="68" fill="#aedcf2" {...thin} />
          <path d="M131 97V83q14-13 28-4 16-16 34-2 18-10 34 3v17z" fill="#8cc08a" />
          <circle cx="205" cy="44" r="8" fill="#ffd95e" />
          <path d="M179 29v68M131 60h96" stroke="#fff" strokeWidth="6" />
          <path d="M176 29v28h-45M182 29v28h45M176 97V63h-45M182 97V63h45" {...thin} fill="none" />
          <path d="M182 74h5" {...line} strokeWidth="3" />
          <rect x="118" y="103" width="122" height="7" rx="2" fill="#fff" {...line} />
        </>
      ),
    },
    {
      word: 'η κουρτίνα',
      box: [98, 10, 162, 100],
      frames: [[98, 10, 48, 100], [212, 10, 48, 100]],
      hits: [[94, 6, 50, 50], [94, 56, 36, 56], [214, 6, 50, 50], [228, 56, 36, 56]],
      art: (
        <>
          <path d="M98 15h162" {...line} stroke="#8a5a34" strokeWidth="4" />
          <circle cx="98" cy="15" r="4" fill="#8a5a34" />
          <circle cx="260" cy="15" r="4" fill="#8a5a34" />
          <path d="M104 16h40q0 38-20 58 6 18 4 34h-24z" fill="#e98d93" {...line} />
          <path d="M254 16h-40q0 38 20 58-6 18-4 34h24z" fill="#e98d93" {...line} />
          <path d="M114 18q1 32-3 52M127 18q-1 26-10 48M244 18q-1 32 3 52M231 18q1 26 10 48M113 82v24M245 82v24" {...thin} stroke="#b95c65" fill="none" />
          <path d="M104 70q12 8 22 3M254 70q-12 8-22 3" {...line} stroke="#fff3df" strokeWidth="5" fill="none" />
        </>
      ),
    },
    {
      word: 'το ρολόι',
      box: [291, 10, 40, 40],
      hits: [[284, 2, 56, 52]],
      phrase: 1,
      art: (
        <>
          <circle cx="311" cy="30" r="19" fill="#3f7fb5" {...line} />
          <circle cx="311" cy="30" r="14.5" fill="#fff" {...thin} />
          <path d="M311 18v2.5M311 39.5V42M299 30h2.5M320.5 30h2.5" {...thin} />
          <path d="M311 30v-9M311 30l6 4" {...line} strokeWidth="2.2" />
          <circle cx="311" cy="30" r="1.8" fill="#d9573f" />
        </>
      ),
    },
    {
      word: 'το ράφι',
      box: [268, 88, 86, 21],
      hits: [[264, 58, 94, 54]],
      phrase: 1,
      needsRoom: true,
      art: (
        <>
          <path d="M280 96v12l11-12M342 96v12l-11-12" fill="none" {...line} strokeWidth="2.5" />
          <rect x="269" y="89" width="84" height="7" rx="1.5" fill={WOOD} {...line} />
        </>
      ),
    },
    {
      word: 'το φλιτζάνι',
      box: [277, 63, 38, 26],
      hits: [[270, 55, 50, 34]],
      accept: ['το φλυτζάνι', 'η κούπα'],
      art: (
        <>
          <path d="M306 69q9-2 8 5-1 6-10 6" fill="none" {...line} strokeWidth="2.6" />
          <path d="M283 65h24q0 20-12 20t-12-20z" fill="#f2c14b" {...line} />
          <ellipse cx="295" cy="65" rx="12" ry="2.6" fill="#7b4a2b" {...thin} />
          <path d="M278 86h34l-5 3h-24z" fill="#fff" {...thin} />
        </>
      ),
    },
    {
      word: 'ο νεροχύτης',
      box: [101, 153, 72, 36],
      hits: [[94, 155, 86, 36]],
      needsRoom: true,
      art: (
        <>
          <path d="M102 158h70v22q0 8-8 8h-54q-8 0-8-8z" fill="#f4f7f8" {...line} />
          <ellipse cx="137" cy="160" rx="34" ry="6.5" fill="#fff" {...line} />
          <ellipse cx="137" cy="161" rx="28" ry="4" fill="#90a5b0" {...thin} />
          <path d="M110 174v5q0 3 4 3" stroke="#c7d3d9" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η βρύση',
      box: [118, 119, 36, 41],
      hits: [[110, 113, 54, 43]],
      art: (
        <>
          <path d="M147 157v-22q0-11-11-11t-11 11v5" fill="none" stroke={INK} strokeWidth="8.5" />
          <path d="M147 156v-21q0-11-11-11t-11 11v4" fill="none" stroke={STEEL} strokeWidth="5.5" />
          <path d="M120 140h10" {...line} strokeWidth="3.5" />
          <path d="M125 147q-4 6 0 7 4-1 0-7z" fill="#5db4e4" {...thin} strokeWidth=".7" />
          <path d="M142 157h10" {...line} strokeWidth="5" />
          <path d="M148 142l7-4" {...line} stroke="#d9573f" strokeWidth="4.5" />
        </>
      ),
    },
    {
      word: 'το ντουλάπι',
      box: [98, 192, 78, 49],
      hits: [[94, 191, 84, 54]],
      phrase: 1,
      needsRoom: true,
      art: (
        <>
          <rect x="99" y="193" width="37" height="47" rx="2" fill={CABINET} {...line} />
          <rect x="138" y="193" width="37" height="47" rx="2" fill={CABINET} {...line} />
          <rect x="105" y="199" width="25" height="35" rx="1.5" fill="none" {...thin} stroke="#527a6d" />
          <rect x="144" y="199" width="25" height="35" rx="1.5" fill="none" {...thin} stroke="#527a6d" />
          <circle cx="132" cy="215" r="2.8" fill="#f2c14b" {...thin} />
          <circle cx="142" cy="215" r="2.8" fill="#f2c14b" {...thin} />
        </>
      ),
    },
    {
      word: 'το συρτάρι',
      box: [180, 169, 76, 72],
      frames: [[180, 169, 76, 41]],
      hits: [[179, 166, 78, 79]],
      needsRoom: true,
      art: (
        <>
          <rect x="182" y="170" width="72" height="14" fill="#3f5a51" {...line} />
          <path d="M190 183l8-10M203 183l3-9M218 183l1-9M233 183l-4-10M245 183l-5-10" stroke={STEEL} strokeWidth="3" strokeLinecap="round" />
          <rect x="180" y="182" width="76" height="27" rx="3" fill="#97c0b1" {...line} />
          <path d="M208 195h20" {...line} stroke="#f2c14b" strokeWidth="5" />
          <path d="M183 212h70" stroke="#4a6d61" strokeWidth="4" />
          <rect x="182" y="215" width="72" height="25" rx="2" fill={CABINET} {...line} />
          <path d="M210 227h16" {...line} stroke="#f2c14b" strokeWidth="4" />
        </>
      ),
    },
    {
      word: 'ο φούρνος',
      box: [262, 153, 92, 91],
      frames: [[268, 180, 80, 58]],
      needsRoom: true,
      ru: 'духовка (вся плита: η κουζίνα)',
      hits: [[258, 159, 98, 86]],
      accept: ['η κουζίνα'],
      art: (
        <>
          <rect x="263" y="158" width="90" height="85" rx="3" fill="#eef1f2" {...line} />
          <rect x="261" y="154" width="94" height="6" rx="2" fill="#54606a" {...line} />
          <circle cx="275" cy="169" r="4" fill="#54606a" />
          <circle cx="289" cy="169" r="4" fill="#54606a" />
          <circle cx="341" cy="169" r="4" fill="#54606a" />
          <rect x="302" y="165" width="25" height="8" rx="1.5" fill="#2e3b36" />
          <path d="M307 169h15" stroke="#7fe0a5" strokeWidth="2" strokeDasharray="3 2" />
          <rect x="270" y="186" width="76" height="49" rx="4" fill="#54606a" {...line} />
          <rect x="278" y="194" width="60" height="33" rx="3" fill="#f0a048" {...thin} />
          <path d="M278 213h60" stroke="#7a4a20" strokeWidth="1.5" />
          <path d="M290 212q0-12 18-12t18 12z" fill="#a9662f" {...thin} />
          <path d="M272 181h72" {...line} stroke="#8b99a3" strokeWidth="4.5" />
        </>
      ),
    },
    {
      word: 'η κατσαρόλα',
      box: [262, 119, 46, 36],
      hits: [[256, 113, 53, 45]],
      art: (
        <>
          <path d="M268 137h-5v6h5M302 137h5v6h-5" fill="none" {...line} strokeWidth="3" />
          <path d="M268 131h34v18q0 5-5 5h-24q-5 0-5-5z" fill="#d9573f" {...line} />
          <path d="M266 131q2-7 19-7t19 7z" fill="#e98270" {...line} />
          <circle cx="285" cy="121.5" r="3" fill={INK} />
          <path d="M273 138v9" stroke="#f3a99c" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το τηγάνι',
      box: [311, 128, 48, 27],
      hits: [[309, 113, 51, 45]],
      art: (
        <>
          <path d="M338 146l18-14" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M340 144l15-11.5" stroke="#c98f55" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M311 143h32l-4 9q-1 2-4 2h-16q-3 0-4-2z" fill="#59656e" {...line} />
          <ellipse cx="327" cy="143" rx="16" ry="4" fill="#3d474f" {...line} />
          <ellipse cx="326" cy="142.5" rx="9" ry="2.3" fill="#fff" />
          <ellipse cx="327" cy="141.8" rx="3.2" ry="1.5" fill="#f5b92e" />
        </>
      ),
    },
    {
      word: 'το τραπέζι',
      box: [46, 260, 248, 140],
      needsRoom: true,
      hits: [[60, 256, 226, 48], [46, 300, 248, 100]],
      art: (
        <>
          <path d="M58 370v30M282 370v30" stroke={INK} strokeWidth="13" />
          <path d="M58 370v30M282 370v30" stroke="#a96f3a" strokeWidth="10" />
          <path d="M72 262h198l22 104H48z" fill={WOOD} {...line} />
          <path d="M48 366h244v10H48z" fill="#a96f3a" {...line} />
          <path d="M66 291h210M60 319h222M54 345h234" stroke="#b67d45" fill="none" />
        </>
      ),
    },
    {
      word: 'ο κάδος',
      box: [5, 261, 42, 64],
      hits: [[0, 256, 52, 74]],
      phrase: 1,
      accept: ['ο κάδος σκουπιδιών', 'ο κάδος των σκουπιδιών', 'ο κάδος απορριμμάτων', 'ο κάδος των απορριμμάτων', 'ο σκουπιδοτενεκές', 'ο σκουπιδοντενεκές', 'το καλάθι', 'το καλάθι των σκουπιδιών', 'το καλάθι απορριμμάτων'],
      art: (
        <>
          <path d="M8 274h36l-4 45q0 5-5 5H17q-5 0-5-5z" fill="#6f8794" {...line} />
          <path d="M18 283l2 32M26 283v32M34 283l-2 32" {...thin} stroke="#4d626e" />
          <path d="M5 274q2-10 21-10t21 10z" fill="#8ea5b1" {...line} />
          <path d="M21 263h10" {...line} strokeWidth="4" />
        </>
      ),
    },
    {
      word: 'η καρέκλα',
      box: [299, 256, 56, 142],
      hits: [[295, 250, 65, 150]],
      art: (
        <>
          <path d="M307 340v48M333 344v52" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
          <path d="M307 340v48M333 344v52" stroke="#3f7fb5" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M351 260v126" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M351 260v126" stroke="#3f7fb5" strokeWidth="5" strokeLinecap="round" />
          <path d="M328 258v68" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M328 258v68" stroke="#3f7fb5" strokeWidth="5" strokeLinecap="round" />
          <path d="M328 262l23 5v13l-23-5zM328 287l23 5v13l-23-5z" fill="#5d9bd0" {...line} />
          <path d="M328 322l25 10-20 11-32-9z" fill="#f2c14b" {...line} />
          <path d="M301 334l32 9 20-11v5l-20 12-32-9z" fill="#3f7fb5" {...line} />
        </>
      ),
    },
    {
      word: 'το μπουκάλι',
      box: [82, 238, 24, 62],
      hits: [[70, 236, 48, 64]],
      accept: ['η φιάλη'],
      art: (
        <>
          <path d="M89 244h10v13q7 5 7 13v25q0 4-4 4H86q-4 0-4-4v-25q0-8 7-13z" fill="#5f9d62" {...line} />
          <rect x="88" y="238" width="12" height="7" rx="2" fill="#d9573f" {...line} />
          <rect x="82" y="274" width="24" height="14" fill="#fff3df" {...thin} />
          <path d="M87 264v6" stroke="#a9d3a5" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το ποτήρι',
      box: [137, 260, 28, 38],
      hits: [[126, 252, 50, 48]],
      art: (
        <>
          <path d="M138 261h26l-4 34q0 2-3 2h-12q-3 0-3-2z" fill="#eaf6fb" fillOpacity=".9" {...line} />
          <path d="M140 273h22l-2.6 21q0 1-2 1h-12.8q-2 0-2-1z" fill="#8fd0ef" />
          <ellipse cx="151" cy="273" rx="11" ry="2" fill="#c4e8f8" />
          <path d="M145 279l1 10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το πιάτο',
      box: [108, 305, 70, 52],
      hits: [[104, 301, 77, 61]],
      art: (
        <>
          <ellipse cx="143" cy="332" rx="34" ry="25" fill="#b9c7cf" {...line} />
          <ellipse cx="143" cy="330" rx="34" ry="25" fill="#fff" {...line} />
          <ellipse cx="143" cy="330" rx="29" ry="20.5" fill="none" stroke="#3f7fb5" strokeWidth="2" />
          <ellipse cx="143" cy="331" rx="21" ry="14" fill="#f3f6f7" {...thin} stroke="#b9c7cf" />
        </>
      ),
    },
    {
      word: 'το πιρούνι',
      box: [77, 304, 16, 56],
      hits: [[62, 301, 42, 62]],
      art: (
        <>
          <path d="M79 306v13q0 6 6 6t6-6v-13M85 306v52" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M79 306v13q0 6 6 6t6-6v-13M85 306v52" fill="none" stroke="#e8eef1" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το μαχαίρι',
      box: [191, 303, 13, 57],
      hits: [[181, 301, 34, 62]],
      art: (
        <>
          <path d="M194 335v-30q9 6 8 30z" fill="#e8eef1" {...line} />
          <path d="M198 337v20" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M198 338v19" stroke="#6b3f22" strokeWidth="5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το κουτάλι',
      box: [226, 303, 18, 57],
      hits: [[215, 301, 42, 62]],
      art: (
        <>
          <path d="M235 324v33" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="235" cy="314" rx="7.5" ry="10" fill="#e8eef1" {...line} />
          <path d="M235 324v33" stroke="#e8eef1" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="235" cy="315" rx="4" ry="6" fill="#c3ced6" />
        </>
      ),
    },
  ],
}
