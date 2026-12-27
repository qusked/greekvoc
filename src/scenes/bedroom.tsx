import type { Scene } from '../lib/scenes'
import { INK, line, thin, WOOD } from './pen'

/** Drawn for this app. Objects are listed from back to front. */

const OAK = '#a96f3a'
const SAGE = '#8fb59c'
const SAGE_DARK = '#6f9a80'
const CURTAIN = '#eebb55'
const CURTAIN_DARK = '#c2842a'
const BLANKET = '#c65a63'

const backdrop = (
  <>
    <rect width="360" height="222" fill="#e6ebf3" />
    <path d="M20 0v222M60 0v222M100 0v222M140 0v222M180 0v222M220 0v222M260 0v222M300 0v222M340 0v222" stroke="#dbe2ed" strokeWidth="8" />
    <rect y="216" width="360" height="184" fill="#e3c197" />
    <path d="M0 244h360M0 280h360M0 326h360M0 366h360M110 222v22M330 244v36M130 280v46M325 326v40M60 366v34M200 366v34" stroke="#cfa97c" fill="none" />
    <rect y="212" width="360" height="8" fill="#fff" {...thin} />
  </>
)

export const bedroom: Scene = {
  id: 'bedroom',
  title: 'Κρεβατοκάμαρα',
  about: 'спальня',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'το κρεβάτι', 'η λάμπα', 'το παράθυρο', 'η ντουλάπα', 'το ρολόι',
    'το μαξιλάρι', 'ο υπολογιστής', 'η σκούπα', 'το βιβλίο', 'το τραπέζι',
    'η κουβέρτα', 'το συρτάρι', 'τα ακουστικά', 'η κουρτίνα', 'ο φορτιστής',
    'το σεντόνι', 'ο διακόπτης', 'το καλοριφέρ', 'η πρίζα',
  ],
  objects: [
    {
      word: 'η ντουλάπα',
      box: [3, 26, 84, 208],
      hits: [[0, 20, 91, 216]],
      art: (
        <>
          <path d="M12 226v7M78 226v7" {...line} strokeWidth="6" />
          <rect x="7" y="34" width="76" height="194" fill={SAGE} {...line} />
          <rect x="4" y="27" width="82" height="9" rx="2" fill="#a9c9b3" {...line} />
          <path d="M7 216h76" {...line} />
          <path d="M45 36v180" {...line} />
          <rect x="13" y="44" width="26" height="76" rx="2" fill="#9dc0a9" {...thin} stroke={SAGE_DARK} />
          <rect x="51" y="44" width="26" height="76" rx="2" fill="#9dc0a9" {...thin} stroke={SAGE_DARK} />
          <rect x="13" y="132" width="26" height="76" rx="2" fill="#9dc0a9" {...thin} stroke={SAGE_DARK} />
          <rect x="51" y="132" width="26" height="76" rx="2" fill="#9dc0a9" {...thin} stroke={SAGE_DARK} />
          <path d="M41.5 116v20M48.5 116v20" {...line} strokeWidth="4.5" />
          <path d="M41.5 116v20M48.5 116v20" stroke="#f2c14b" strokeWidth="2.2" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το παράθυρο',
      box: [109, 18, 130, 98],
      hits: [[112, 17, 124, 103]],
      art: (
        <>
          <rect x="114" y="22" width="120" height="86" rx="2" fill="#fff" {...line} />
          <rect x="121" y="29" width="106" height="72" fill="#aedcf2" {...thin} />
          <path d="M121 101V86q16-13 32-4 18-15 38-2 20-10 36 3v18z" fill="#8cc08a" />
          <circle cx="194" cy="46" r="7.5" fill="#ffd95e" />
          <path d="M146 50q0-6 6-6 3-5 8-1 5 0 5 7z" fill="#fff" />
          <path d="M174 29v72" stroke="#fff" strokeWidth="6" />
          <path d="M171 29v72M177 29v72" {...thin} />
          <path d="M177 68h5" {...line} strokeWidth="3" />
          <rect x="110" y="107" width="128" height="8" rx="2" fill="#fff" {...line} />
        </>
      ),
    },
    {
      word: 'η κουρτίνα',
      box: [93, 8, 162, 118],
      frames: [[93, 8, 48, 118], [207, 8, 48, 118]],
      hits: [[93, 4, 46, 64], [93, 68, 37, 60], [209, 4, 47, 64], [218, 68, 38, 60]],
      art: (
        <>
          <path d="M98 13h152" {...line} stroke="#8a5a34" strokeWidth="4" />
          <circle cx="98" cy="13" r="4" fill="#8a5a34" />
          <circle cx="250" cy="13" r="4" fill="#8a5a34" />
          <path d="M102 14h38q0 44-16 66 5 22 4 45h-26z" fill={CURTAIN} {...line} />
          <path d="M246 14h-38q0 44 16 66-5 22-4 45h26z" fill={CURTAIN} {...line} />
          <path d="M112 16q1 36-2 60M125 16q-1 32-8 58M236 16q-1 36 2 60M223 16q1 32 8 58M110 88v34M119 88v34M238 88v34M229 88v34" {...thin} stroke={CURTAIN_DARK} fill="none" />
          <path d="M102 78q12 8 22 3M246 78q-12 8-22 3" {...line} stroke="#fff3df" strokeWidth="5" fill="none" />
        </>
      ),
    },
    {
      word: 'το καλοριφέρ',
      box: [94, 138, 57, 77],
      hits: [[92, 131, 60, 88]],
      accept: ['το σώμα καλοριφέρ', 'το θερμαντικό σώμα'],
      art: (
        <>
          <path d="M146 200h4v14" fill="none" {...line} strokeWidth="4" />
          <path d="M100 206v8M138 206v8" {...line} strokeWidth="4" />
          <path d="M98 150h44M98 196h44" stroke={INK} strokeWidth="9" />
          <path d="M98 150h44M98 196h44" stroke="#dfe5e8" strokeWidth="6" />
          <rect x="95" y="140" width="9" height="67" rx="4.5" fill="#fff" {...line} />
          <rect x="105.5" y="140" width="9" height="67" rx="4.5" fill="#fff" {...line} />
          <rect x="116" y="140" width="9" height="67" rx="4.5" fill="#fff" {...line} />
          <rect x="126.5" y="140" width="9" height="67" rx="4.5" fill="#fff" {...line} />
          <rect x="137" y="140" width="9" height="67" rx="4.5" fill="#fff" {...line} />
          <path d="M101.5 147v53M112 147v53M122.5 147v53M133 147v53M143.5 147v53" stroke="#cdd6db" strokeWidth="2" strokeLinecap="round" />
          <circle cx="147" cy="197" r="3.5" fill="#d9573f" {...thin} />
        </>
      ),
    },
    {
      word: 'ο διακόπτης',
      box: [272, 97, 30, 30],
      hits: [[262, 88, 48, 48]],
      accept: ['ο διακόπτης φωτός', 'ο διακόπτης του φωτός'],
      art: (
        <g transform="translate(3 15)">
          <rect x="270" y="83" width="28" height="28" rx="4" fill="#fff" {...line} />
          <rect x="277" y="88" width="14" height="18" rx="1.5" fill="#f4f7f8" {...thin} />
          <path d="M277.5 97h13v7q0 1.5-1.5 1.5h-10q-1.5 0-1.5-1.5z" fill="#cdd6db" />
          <path d="M277 97h14" {...thin} />
          <circle cx="284" cy="92.5" r="1.4" fill="#d9573f" />
        </g>
      ),
    },
    {
      word: 'η πρίζα',
      box: [320, 96, 32, 32],
      hits: [[312, 88, 48, 48]],
      art: (
        <g transform="translate(0 -26)">
          <rect x="321" y="123" width="30" height="30" rx="4" fill="#fff" {...line} />
          <circle cx="336" cy="138" r="10.5" fill="#dfe5e8" {...thin} />
          <circle cx="331.5" cy="138" r="2" fill={INK} />
          <circle cx="340.5" cy="138" r="2" fill={INK} />
          <path d="M336 127.500v3M336 145.500v3" {...line} stroke="#8b99a3" strokeWidth="2.5" />
        </g>
      ),
    },
    {
      word: 'το κρεβάτι',
      box: [133, 144, 164, 250],
      hits: [[153, 138, 137, 82], [130, 344, 168, 52]],
      needsRoom: true,
      art: (
        <>
          <path d="M156 226v-62q0-9 9-10 56-17 114 0 9 1 9 10v62z" fill={OAK} {...line} />
          <path d="M165 205v-36q56-17 114 0v36z" fill="#bd8148" {...thin} />
          <path d="M160 204h125l9 158H137z" fill="#fff" {...line} />
          <path d="M141 382v10M289 382v10" {...line} strokeWidth="8" />
          <rect x="134" y="350" width="162" height="35" rx="5" fill={OAK} {...line} />
          <rect x="143" y="358" width="144" height="19" rx="2" fill="#bd8148" {...thin} />
        </>
      ),
    },
    {
      word: 'το σεντόνι',
      phrase: 1,
      box: [152, 203, 136, 77],
      frames: [[154, 236, 132, 32]],
      hits: [[150, 203, 140, 67]],
      needsRoom: true,
      art: (
        <>
          <path d="M160 204h125l4 73H150z" fill="#dcebf8" {...line} />
          <path d="M170 206l-7 70M187 206l-5 70M204 206l-3 70M221 206v70M238 206l1 70M255 206l3 70M272 206l4 70" stroke="#a9c8e6" strokeWidth="3" />
        </>
      ),
    },
    {
      word: 'το μαξιλάρι',
      box: [175, 180, 94, 52],
      hits: [[172, 178, 100, 56]],
      accept: ['το μαξιλαράκι'],
      art: (
        <>
          <path d="M178 184q44-6 88 0 5 1 3 7-4 15 0 33 1 6-5 6-42 4-84 0-6 0-5-6 4-18 0-33-2-6 3-7z" fill="#fffaf0" {...line} />
          <path d="M184 190q8 5 10 11M260 190q-8 5-10 11M184 224q6-3 9-8M260 224q-6-3-9-8" fill="none" {...thin} stroke="#cbb99c" />
          <path d="M207 208q15 6 30 0" fill="none" {...thin} stroke="#cbb99c" />
        </>
      ),
    },
    {
      word: 'η κουβέρτα',
      box: [135, 268, 160, 83],
      hits: [[134, 270, 162, 80]],
      accept: ['το πάπλωμα', 'το κουβερτάκι'],
      needsRoom: true,
      art: (
        <>
          <path d="M147 274q74-9 145 0l3 76H136z" fill={BLANKET} {...line} />
          <path d="M172 272l-10 77M208 270l-4 79M244 270l3 79M276 272l8 77" stroke="#f3d9a0" strokeWidth="3" />
          <path d="M143 301q75-7 150 0M140 327q77-7 154 0" stroke="#f3d9a0" strokeWidth="3" fill="none" />
          <path d="M147 274q74-9 145 0l1 11q-74-8-148 0z" fill="#e08a8d" {...line} />
        </>
      ),
    },
    {
      word: 'το βιβλίο',
      box: [218, 296, 58, 38],
      hits: [[212, 290, 70, 49]],
      art: (
        <>
          <path d="M224 299h45l6 34h-56z" fill="#3f7fb5" {...line} />
          <path d="M247 301q-9-5-20-2l-5 29q14-4 25 2zM247 301q9-5 20-2l5 29q-14-4-25 2z" fill="#fff" {...line} />
          <path d="M230 305q7-2 13 1M229 311q8-2 14 1M228 317q8-2 15 1M227 323q8-2 16 1M251 306q6-3 13-1M251 312q7-3 14-1M251 318q8-3 15-1M251 324q8-3 16-1" fill="none" stroke="#9aa7b0" strokeWidth="1.3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το συρτάρι',
      phrase: 1,
      box: [299, 210, 58, 77],
      frames: [[299, 224, 58, 32]],
      hits: [[295, 211, 65, 80]],
      needsRoom: true,
      art: (
        <>
          <path d="M306 280v7M350 280v7" {...line} strokeWidth="5" />
          <rect x="303" y="218" width="50" height="64" fill={WOOD} {...line} />
          <rect x="299" y="211" width="58" height="8" rx="2" fill="#dba76d" {...line} />
          <rect x="306" y="222" width="44" height="13" fill="#5a3a22" {...line} />
          <path d="M311 235v-6q8-5 14 0v6z" fill="#fff" {...thin} />
          <path d="M327 235v-7q9-3 17 0v7z" fill="#8f6bb3" {...thin} />
          <rect x="300" y="233" width="56" height="22" rx="2.5" fill="#dba76d" {...line} />
          <circle cx="328" cy="244" r="3.5" fill="#f2c14b" {...thin} />
          <path d="M305 258h46" stroke={OAK} strokeWidth="4" />
          <rect x="307" y="262" width="42" height="16" rx="1.5" fill="#b67d45" {...thin} />
          <circle cx="328" cy="270" r="2.8" fill="#f2c14b" {...thin} />
        </>
      ),
    },
    {
      word: 'η λάμπα',
      ru: 'лампа',
      phrase: 1,
      box: [292, 156, 34, 56],
      hits: [[290, 150, 38, 61]],
      accept: ['το φωτιστικό', 'το φως', 'το πορτατίφ', 'το αμπαζούρ'],
      art: (
        <>
          <path d="M309 180v10" {...line} strokeWidth="4" />
          <path d="M309 188q9 6 7 14-1 5-3 8h-8q-2-3-3-8-2-8 7-14z" fill="#3f7fb5" {...line} />
          <path d="M306 194q-2 4-1 9" fill="none" stroke="#a9c8e6" strokeWidth="2" strokeLinecap="round" />
          <path d="M302 157h14l9 26h-32z" fill="#ffe9a8" {...line} />
          <path d="M304 161l-6 17" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το ρολόι',
      example: ['Το *ρολόι* χτυπάει κάθε πρωί στις επτά.', 'Будильник звонит каждое утро в семь.'],
      box: [329, 176, 28, 36],
      hits: [[325, 168, 35, 43]],
      accept: ['το ξυπνητήρι'],
      ru: 'часы (будильник: το ξυπνητήρι)',
      art: (
        <>
          <path d="M335 206l-3 5M351 206l3 5" {...line} strokeWidth="3" />
          <path d="M338 181q3-5 10 0" fill="none" {...line} strokeWidth="2" />
          <path d="M331 189q-2-7 6-8l1 3zM355 189q2-7-6-8l-1 3z" fill="#f2c14b" {...line} />
          <circle cx="343" cy="197" r="12.5" fill="#d9573f" {...line} />
          <circle cx="343" cy="197" r="9" fill="#fff" {...thin} />
          <path d="M343 197v-6M343 197l4 2.5" {...line} strokeWidth="1.8" />
        </>
      ),
    },
    {
      word: 'το τραπέζι',
      example: ['Ο υπολογιστής μου είναι πάνω στο *τραπέζι*.', 'Мой компьютер стоит на столе.'],
      box: [3, 265, 124, 129],
      hits: [[2, 262, 126, 134]],
      accept: ['το γραφείο', 'το τραπεζάκι'],
      art: (
        <>
          <path d="M22 336v24M108 336v24M13 336v54M117 336v54" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M22 336v24M108 336v24M13 336v54M117 336v54" stroke="#8a5a34" strokeWidth="5" strokeLinecap="round" />
          <path d="M16 266h98l12 60H4z" fill={WOOD} {...line} />
          <path d="M4 326h122v11H4z" fill={OAK} {...line} />
          <path d="M12 286h106M8 307h114" stroke="#b67d45" />
        </>
      ),
    },
    {
      word: 'ο υπολογιστής',
      box: [14, 238, 62, 53],
      hits: [[10, 237, 67, 55]],
      accept: ['το λάπτοπ', 'ο φορητός υπολογιστής', 'το κομπιούτερ', 'ο φορητός'],
      art: (
        <g transform="translate(2 0)">
          <rect x="17" y="239" width="52" height="36" rx="3" fill="#54606a" {...line} />
          <rect x="21" y="243" width="44" height="28" fill="#8fd0ef" />
          <path d="M21 271v-7l11-10 9 8 8-6 16 12v3z" fill="#3f7fb5" />
          <circle cx="56" cy="250" r="3.5" fill="#ffd95e" />
          <path d="M17 275h52l5 13H12z" fill="#dfe5e8" {...line} />
          <path d="M20 278h46M18.5 281.5h49" stroke="#54606a" strokeWidth="2" strokeDasharray="3 1.2" />
          <path d="M36 285.500h14" stroke="#9aa7b0" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 288h62v2H12z" fill="#9aa7b0" {...thin} />
        </g>
      ),
    },
    {
      word: 'τα ακουστικά',
      box: [80, 261, 37, 41],
      hits: [[77, 256, 43, 48]],
      art: (
        <g transform="translate(1 0)">
          <path d="M84 286v-8q0-13 13.5-13t13.5 13v8" fill="none" stroke={INK} strokeWidth="7" />
          <path d="M84 286v-8q0-13 13.5-13t13.5 13v8" fill="none" stroke="#8f6bb3" strokeWidth="4" />
          <rect x="80" y="281" width="8" height="20" rx="4" fill="#8f6bb3" {...line} />
          <rect x="107" y="281" width="8" height="20" rx="4" fill="#8f6bb3" {...line} />
          <rect x="87" y="282" width="5" height="18" rx="2.5" fill="#3a2a40" {...thin} />
          <rect x="103" y="282" width="5" height="18" rx="2.5" fill="#3a2a40" {...thin} />
        </g>
      ),
    },
    {
      word: 'ο φορτιστής',
      phrase: 1,
      box: [14, 297, 60, 28],
      hits: [[9, 292, 65, 34]],
      accept: ['ο φορτιστής κινητού', 'ο φορτιστής του κινητού'],
      art: (
        <>
          <path d="M37 311h8q8 0 8-6t7-6 7 7-8 8-10 5" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M37 311h8q8 0 8-6t7-6 7 7-8 8-10 5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <path d="M15 307h8M15 315h8" {...line} strokeWidth="3" />
          <rect x="21" y="301" width="18" height="20" rx="3" fill="#fff" {...line} />
          <rect x="44" y="316" width="8" height="6" rx="1" fill="#fff" {...thin} />
        </>
      ),
    },
    {
      word: 'η σκούπα',
      ru: 'метла, веник',
      phrase: 1,
      box: [303, 291, 51, 104],
      hits: [[298, 291, 62, 107]],
      art: (
        <g transform="rotate(14 327 372)">
          <path d="M327 292v62" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
          <path d="M327 292v62" stroke="#4f9a94" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M320 358h14q3 14 10 30-17 5-34 0 7-16 10-30z" fill="#f2c14b" {...line} />
          <path d="M322 366l-5 22M327 366v24M332 366l5 22" {...thin} stroke="#c2842a" />
          <path d="M317.5 372q9.5 3 19 0" fill="none" stroke="#d9573f" strokeWidth="3" />
          <path d="M321 350h12l2 10h-16z" fill="#d9573f" {...line} />
        </g>
      ),
    },
  ],
}
