import type { Scene } from '../lib/scenes'
import { INK, line, thin } from './pen'

/** Drawn for this app. Objects are listed from back to front. */

const HORSE = '#a9683c'
const HORSE_DARK = '#8a5230'
const MANE = '#4a2f20'
const GOAT = '#b5aca1'
const GOAT_DARK = '#8f867c'
const PIG = '#f3a9b0'
const PIG_DARK = '#e08791'
const FROG = '#6cbf4b'

const backdrop = (
  <>
    <rect width="360" height="140" fill="#cfeaf5" />
    <path d="M0 122q50-14 110-4t120 2 130-6v286H0z" fill="#b9d98a" />
    <path d="M0 196q70-12 150 6 110 12 210-10v208H0z" fill="#a9cf79" />
    <path d="M0 330q80-10 170 2t190-6v74H0z" fill="#9ac46b" />
    <path d="M118 214l2-6 2 6M240 226l2-6 2 6M112 262l2-6 2 6M8 268l2-6 2 6M304 268l2-6 2 6M234 392l2-6 2 6M300 394l2-6 2 6" fill="none" stroke="#7fae55" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </>
)

export const village: Scene = {
  id: 'village',
  title: 'Στο χωριό',
  about: 'в деревне',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'η αγελάδα', 'ο ήλιος', 'το άλογο', 'το σπίτι', 'η κότα',
    'το δέντρο', 'το γουρούνι', 'το βουνό', 'η χελώνα', 'το λουλούδι',
    'το πρόβατο', 'η πεταλούδα', 'το ποτάμι', 'το κουνέλι', 'το σύννεφο',
    'η μέλισσα', 'η κατσίκα', 'η γέφυρα', 'ο βάτραχος',
  ],
  objects: [
    {
      word: 'ο ήλιος',
      box: [8, 5, 58, 58],
      hits: [[0, 0, 76, 68]],
      art: (
        <>
          <path d="M37 7v6M37 55v6M10 34h6M58 34h6M18 15l4 4M52 49l4 4M56 15l-4 4M22 49l-4 4" {...line} stroke="#f0a92e" strokeWidth="4" />
          <circle cx="37" cy="34" r="16" fill="#ffd95e" {...line} />
          <path d="M27 32q1-7 8-8" fill="none" stroke="#fff3c4" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το βουνό',
      box: [82, 23, 196, 109],
      hits: [[150, 20, 40, 36], [128, 54, 86, 36], [206, 62, 40, 36], [108, 78, 156, 54], [88, 98, 180, 34]],
      art: (
        <>
          <path d="M83 131l45-60 12 6 30-53 36 56 18-16 53 67z" fill="#94a0b8" {...line} />
          <path d="M170 24l36 56 18-16 53 67h-78q-6-34-18-52 0-28-11-55z" fill="#7b88a3" />
          <path d="M170 24l-17 30 8-3 7 8 8-7 7 6 6-4z" fill="#fff" {...thin} />
          <path d="M224 64l-10 9 7 2 6-3 7 4z" fill="#fff" {...thin} />
          <path d="M140 77l-8 16M206 80l9 16" fill="none" {...thin} />
          <path d="M83 131l45-60 12 6 30-53 36 56 18-16 53 67z" fill="none" {...line} />
        </>
      ),
    },
    {
      word: 'το σύννεφο',
      box: [221, 11, 87, 41],
      hits: [[214, 5, 102, 50]],
      accept: ['το συννεφάκι'],
      ru: 'облако',
      phrase: 1,
      art: (
        <>
          <path d="M236 50q-14 0-14-11t13-11q2-15 18-15 12 0 17 9 5-4 12-2 9 2 9 11 15-1 15 10 0 9-12 9z" fill="#fff" {...line} />
          <path d="M238 43h52" stroke="#d5e3ec" strokeWidth="4" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το ποτάμι',
      box: [135, 127, 87, 273],
      hits: [[158, 131, 46, 36], [149, 186, 65, 60], [152, 230, 66, 80], [146, 290, 72, 60], [138, 340, 80, 60]],
      frames: [[143, 217, 75, 117]],
      accept: ['ο ποταμός', 'το ποταμάκι'],
      needsRoom: true,
      art: (
        <>
          <path d="M184 131C182 142 148 142 148 200q0 26 4 50 4 30-6 60-10 34-10 91h84q-6-40-2-76 4-40 0-72-4-30-4-56C214 158 188 150 196 131z" fill="#6bb8e2" {...line} />
          <path d="M171 152q6-3 12 0M164 226q6-4 12 0t12 0M184 250q6-4 12 0t12 0M162 278q6-4 12 0t12 0M182 306q6-4 12 0t12 0M154 326q6-4 12 0t12 0" fill="none" stroke="#d3eefa" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η γέφυρα',
      box: [123, 154, 116, 58],
      hits: [[119, 154, 125, 36], [119, 176, 34, 38], [210, 176, 34, 38]],
      accept: ['το γεφύρι', 'το γιοφύρι'],
      art: (
        <>
          <path d="M126 211v-31q55-38 110 0v31h-24q0-27-31-27t-31 27z" fill="#d8c6a8" {...line} />
          <path d="M150 211q0-27 31-27t31 27" fill="none" stroke="#b39c78" strokeWidth="5" />
          <path d="M147 211q0-30 34-30t34 30M150 211q0-27 31-27t31 27M160 191l-4-5M170 186l-2-5M181 184v-4M192 186l2-5M202 191l4-5M153 200l-5-3M209 200l5-3" fill="none" {...thin} />
          <path d="M126 192h11M132 201h13M126 201h2M236 192h-11M230 201h-13" {...thin} stroke="#a58d69" />
          <path d="M126 178q55-38 110 0" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M126 178q55-38 110 0" fill="none" stroke="#efe2c8" strokeWidth="5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το σπίτι',
      box: [259, 67, 98, 112],
      hits: [[260, 64, 100, 56], [267, 110, 93, 72]],
      accept: ['το σπιτάκι', 'η μονοκατοικία'],
      phrase: 1,
      art: (
        <>
          <path d="M327 90V69h13v30z" fill="#e9d9bf" {...line} />
          <path d="M324 68h19" {...line} strokeWidth="4" />
          <path d="M269 112l39-34 39 34v66h-78z" fill="#fff6e4" {...line} />
          <path d="M308 72l49 40-5 7-44-36-44 36-5-7z" fill="#d9573f" {...line} />
          <path d="M274 104l3 4M284 96l3 4M294 88l3 4M342 104l-3 4M332 96l-3 4M322 88l-3 4" {...thin} />
          <circle cx="308" cy="105" r="6" fill="#aedcf2" {...line} />
          <path d="M299 178v-34q0-9 9-9t9 9v34z" fill="#3f7fb5" {...line} />
          <circle cx="313" cy="159" r="1.7" fill="#f2c14b" />
          <path d="M276 130h16v18h-16zM324 130h16v18h-16z" fill="#aedcf2" {...line} />
          <path d="M284 130v18M276 139h16M332 130v18M324 139h16" {...thin} />
        </>
      ),
    },
    {
      word: 'το δέντρο',
      box: [3, 72, 82, 128],
      hits: [[0, 69, 88, 92], [24, 160, 42, 42]],
      accept: ['το δένδρο', 'το δεντράκι'],
      art: (
        <>
          <path d="M36 198q5-10 3-30l-12-20 6-3 9 11 2-20h6l1 22 10-12 5 4-14 20q-1 18 5 28z" fill="#9a6840" {...line} />
          <path d="M22 156q-18-1-18-18 0-12 10-16-5-16 8-23 3-25 24-25 20 0 22 20 14 4 11 21 6 5 5 16-2 20-22 21-6 8-16 4-14 8-24 0z" fill="#5fae62" {...line} />
          <path d="M22 118q2-9 11-9M36 92q3-8 12-8M50 114q4-8 13-6M30 142q5-7 13-5M58 136q5-6 12-4" fill="none" stroke="#8fce86" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M14 122q4 4 9 4M79 115q-3 5-9 6" fill="none" {...thin} />
        </>
      ),
    },
    {
      word: 'η πεταλούδα',
      box: [70, 160, 46, 41],
      hits: [[67, 157, 51, 46]],
      accept: ['η πεταλουδίτσα'],
      art: (
        <g transform="translate(-4 0)">
          <path d="M96 176q-3-20-16-14-10 6-2 15 6 6 18 3zM98 176q3-20 16-14 10 6 2 15-6 6-18 3z" fill="#ffd23f" {...line} />
          <path d="M96 180q-14-1-15 8 0 11 9 10 6-2 6-14zM98 180q14-1 15 8 0 11-9 10-6-2-6-14z" fill="#f7b32b" {...line} />
          <circle cx="84" cy="170" r="3.5" fill="#e2703a" />
          <circle cx="110" cy="170" r="3.5" fill="#e2703a" />
          <circle cx="88" cy="190" r="2.5" fill="#fff" />
          <circle cx="106" cy="190" r="2.5" fill="#fff" />
          <path d="M96 170q-1-7-5-8M98 170q1-7 5-8" fill="none" {...thin} />
          <path d="M97 171v24" {...line} strokeWidth="5" />
        </g>
      ),
    },
    {
      word: 'η αγελάδα',
      box: [3, 204, 110, 65],
      hits: [[0, 203, 116, 68]],
      accept: ['η γελάδα', 'η αγελαδίτσα'],
      art: (
        <>
          <path d="M101 224q9 4 6 22" fill="none" {...line} strokeWidth="3" />
          <path d="M107 243q-5 6-1 13 6-5 1-13z" fill={INK} {...thin} />
          <path d="M53 242h8v20h-8zM83 242h8v20h-8z" fill="#d9d9d4" {...line} />
          <path d="M71 246h15q1 10-3 10l-1 3h-2l-1-3h-3l-1 3h-2l-1-3q-3-2-1-10z" fill="#f3a9b0" {...thin} />
          <path d="M42 240h9v27h-9zM91 236h9v31h-9z" fill="#fff" {...line} />
          <path d="M42 262h9v5h-9zM91 262h9v5h-9zM53 258h8v4h-8zM83 258h8v4h-8z" fill={INK} />
          <path d="M34 224q2-8 14-8h42q12 0 12 14v12q0 8-10 8H52q-18 0-18-14z" fill="#fff" {...line} />
          <path d="M54 216.500h22q3 17-10 17-14-1-12-17zM101.5 226q-15-1-15 9 1 11 14 8 1-3 1-8zM60 249.500q1-8 9-8t9 8z" fill={INK} />
          <path d="M14 221q-10-4-10 2 4 6 11 3zM36 221q10-4 10 2-4 6-11 3z" fill="#fff" {...line} />
          <path d="M17 215q-8-2-6-10 5 5 11 6zM33 215q8-2 6-10-5 5-11 6z" fill="#efe2c8" {...line} />
          <path d="M17 212h16q5 0 4 8l-3 17q-2 7-9 7t-9-7l-3-17q-1-8 4-8z" fill="#fff" {...line} />
          <path d="M27 213h6q4 1 3 8l-1 8q-8 0-8-16z" fill={INK} />
          <ellipse cx="25" cy="238" rx="11" ry="7" fill="#f3a9b0" {...line} />
          <circle cx="21" cy="237" r="1.5" fill={INK} />
          <circle cx="29" cy="237" r="1.5" fill={INK} />
          <circle cx="19.5" cy="224" r="2" fill={INK} />
          <circle cx="31" cy="224" r="2.2" fill="#fff" />
          <circle cx="31" cy="224" r="1.3" fill={INK} />
        </>
      ),
    },
    {
      word: 'το άλογο',
      box: [254, 183, 98, 82],
      hits: [[248, 182, 112, 84]],
      accept: ['το αλογάκι'],
      art: (
        <>
          <path d="M336 215q16 1 14 20 0 12-6 18-7-2-6-12 1-12-6-16z" fill={MANE} {...line} />
          <path d="M296 234h8l-1 28h-7zM316 234h9l-2 13 2 15h-7l-3-14z" fill={HORSE_DARK} {...line} />
          <path d="M284 230h11l-3 33h-7zM326 228h13l-4 17 3 18h-7l-5-18z" fill={HORSE} {...line} />
          <path d="M296 258.500h7v4h-7zM317.5 258.500h7v4h-7zM285 258.500h7.500v5H285zM330 258.500h7.500v5H331z" fill={INK} />
          <path d="M279 190l-21 17q-4 4-1 8 4 4 10 1l12-6q0 11 4 20 1 8 6 11 18 5 36-1 17-3 15-18-2-10-14-10-13 2-22 0-6-20-25-22z" fill={HORSE} {...line} />
          <path d="M280 191l3-7 4 8zM274 193v-9l8 6z" fill={HORSE} {...line} />
          <path d="M280 187q22 2 29 26-6 2-10-2-1-3-4-3-1-5-5-6-1-5-5-6-4-5-8-3-1-5 3-6z" fill={MANE} {...line} />
          <circle cx="272" cy="200" r="2" fill={INK} />
          <circle cx="260" cy="210" r="1.2" fill={INK} />
          <path d="M260 215q4 0 6-3" fill="none" {...thin} />
          <path d="M313 219q12-2 19 2" fill="none" stroke="#c98a5f" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το πρόβατο',
      box: [6, 273, 68, 53],
      hits: [[0, 271, 78, 58]],
      accept: ['το προβατάκι', 'η προβατίνα'],
      art: (
        <>
          <path d="M22 302h6v22h-6zM31 304h6v18h-6zM43 304h6v18h-6zM51 301h6v23h-6z" fill="#5b4a40" {...line} />
          <path d="M16 306q-10-3-7-12-4-9 5-12 2-9 13-7 6-5 13 0 10-3 14 6 9 3 6 12 3 9-6 12-3 8-12 5-7 5-13 0-10 3-13-4z" fill="#fffaf0" {...line} />
          <path d="M20 290q5 5 10 0M31 284q5 5 10 0M28 300q5 5 10 0M41 297q5 5 10 0" fill="none" {...thin} stroke="#c3b8a6" strokeWidth="1.8" />
          <path d="M52 284q8-7 15 0l5 9q2 6-4 7-7 1-12-3-6-5-4-13z" fill="#5b4a40" {...line} />
          <path d="M55 285q-9 1-8 8 7 1 10-5z" fill="#5b4a40" {...line} />
          <path d="M51 285q-3-6 3-7 2-5 7-2 6-1 5 5-2 5-6 3-4 4-9 1z" fill="#fffaf0" {...line} />
          <circle cx="63" cy="289" r="2.2" fill="#fff" />
          <circle cx="63.5" cy="289" r="1.2" fill={INK} />
        </>
      ),
    },
    {
      word: 'η κότα',
      box: [83, 273, 46, 53],
      hits: [[80, 271, 52, 58]],
      accept: ['η κοτούλα', 'η όρνιθα'],
      art: (
        <>
          <path d="M103 314v9M112 314v9M98 324h7M107 324h7" fill="none" {...line} stroke="#d98a1e" strokeWidth="2.5" />
          <path d="M92 281q-3-6 2-6 2-4 5 0 5-2 4 6z" fill="#d9403a" {...line} />
          <path d="M91 286q0-8 7-8 8 0 9 11 5 7 11 2 5-4 7-11 6 17-1 28-6 8-15 8-18 0-19-16z" fill="#d98a4a" {...line} />
          <path d="M103 298q8-3 17 0-2 11-10 11-7-1-7-11z" fill="#b9683a" {...line} />
          <path d="M91 285l-7 3 7 3z" fill="#f2c14b" {...line} />
          <path d="M91 292q-3 6 1 7 3-2 2-7z" fill="#d9403a" {...thin} />
          <circle cx="96.5" cy="285" r="1.7" fill={INK} />
        </>
      ),
    },
    {
      word: 'το γουρούνι',
      box: [225, 281, 63, 46],
      hits: [[220, 275, 70, 55]],
      accept: ['το γουρουνάκι', 'ο χοίρος'],
      art: (
        <>
          <path d="M278 298q7 1 7-4-2-5-5-1 0 5 6 4" fill="none" {...line} stroke="#c9626d" strokeWidth="2.2" />
          <path d="M248 314h7v10h-7zM264 314h7v10h-7z" fill={PIG_DARK} {...line} />
          <path d="M241 312h8v14h-8zM270 310h8v16h-8z" fill={PIG} {...line} />
          <path d="M236 302q0-18 24-18 21 0 21 17 0 18-21 18-24 0-24-17z" fill={PIG} {...line} />
          <path d="M229 292q3-9 13-9 13 0 13 13t-13 14q-9 0-12-6z" fill={PIG} {...line} />
          <path d="M244 285q9-6 11 2 0 7-5 9-1-7-6-11z" fill={PIG_DARK} {...line} />
          <rect x="226" y="293" width="9" height="12" rx="4" fill={PIG_DARK} {...line} />
          <path d="M229 297v3.500M232 297v3.5" {...line} />
          <circle cx="239" cy="293" r="1.8" fill={INK} />
          <path d="M235 305q3 2 6 0" fill="none" {...thin} />
        </>
      ),
    },
    {
      word: 'η κατσίκα',
      box: [293, 267, 63, 62],
      hits: [[291, 267, 69, 65]],
      accept: ['η γίδα', 'το κατσίκι', 'η κατσικούλα', 'ο τράγος'],
      art: (
        <>
          <path d="M298 295q-5-4-3-10 7 1 9 8z" fill={GOAT_DARK} {...line} />
          <path d="M306 308h6v17h-6zM321 308h6v17h-6z" fill={GOAT_DARK} {...line} />
          <path d="M298 304h7v23h-7zM327 304h7v23h-7z" fill={GOAT} {...line} />
          <path d="M298 323h7v4h-7zM327 323h7v4h-7z" fill={INK} />
          <path d="M297 300q0-9 9-8 10 2 17-1 5-4 7-11l12 13q-4 5-6 12-2 9-11 8l-17-1q-11 1-11-12z" fill={GOAT} {...line} />
          <path d="M339 294q0 8 4 14 1-3 3-4 3-4 3-10z" fill="#e6dfd4" {...line} />
          <path d="M328 284q2-6 9-5l10 7q7 4 7 8t-6 3h-8q-12-1-12-13z" fill={GOAT} {...line} />
          <path d="M336 280q-3-12-16-12 7 5 9 14zM341 281q0-11-9-13 3 5 3 12z" fill="#efe2c8" {...line} />
          <path d="M332 285q-10-1-11 5 6 4 13-1z" fill={GOAT_DARK} {...line} />
          <circle cx="341" cy="287" r="1.8" fill={INK} />
          <path d="M351 291v1M346 295h5" {...thin} />
        </>
      ),
    },
    {
      word: 'το λουλούδι',
      box: [6, 333, 42, 63],
      hits: [[0, 331, 53, 69]],
      accept: ['το λουλουδάκι', 'το άνθος'],
      art: (
        <>
          <path d="M27 362v32" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M27 362v32" stroke="#3d7a45" strokeWidth="3" strokeLinecap="round" />
          <path d="M27 390q-14 0-16-11 13-1 16 11zM27 386q3-12 16-11-2 11-16 11z" fill="#5fae62" {...line} />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="27" cy="342" rx="6.5" ry="8" transform={`rotate(${a} 27 353)`} fill="#d9403a" {...line} />
          ))}
          <circle cx="27" cy="353" r="6.5" fill="#ffd95e" {...line} />
        </>
      ),
    },
    {
      word: 'η χελώνα',
      box: [57, 349, 75, 46],
      hits: [[54, 341, 80, 59]],
      accept: ['το χελωνάκι', 'η χελωνίτσα'],
      art: (
        <>
          <path d="M62 383l-5 5 9 1z" fill="#a9bf5b" {...line} />
          <path d="M67 382h11v9q0 3-4 3h-7q-3-1-2-4zM98 382h11l2 8q0 4-4 4h-6q-3 0-3-3z" fill="#a9bf5b" {...line} />
          <path d="M104 383q8-1 9-11 1-10 10-10 9 1 8 10-1 6-9 6-2 10-12 11z" fill="#a9bf5b" {...line} />
          <path d="M60 384q0-34 27-34t27 34z" fill="#a8733f" {...line} />
          <path d="M79 361h16l5 11-6 10H80l-6-10z" fill="#c9954f" {...thin} />
          <path d="M79 361l-3-8M95 361l3-8M100 372l11-2M74 372l-11-2" {...thin} />
          <path d="M59 384h56" {...line} strokeWidth="5" />
          <path d="M60 384h54" stroke="#e3c27a" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="125" cy="368" r="1.8" fill={INK} />
          <path d="M124 374q3 0 5-2" fill="none" {...thin} />
        </>
      ),
    },
    {
      word: 'ο βάτραχος',
      box: [146, 343, 66, 52],
      hits: [[154, 340, 50, 40], [144, 362, 70, 36]],
      accept: ['το βατράχι', 'το βατραχάκι'],
      art: (
        <>
          <ellipse cx="179" cy="385" rx="32" ry="9" fill="#3d8a55" {...line} />
          <path d="M160 384q-9-1-7-12 3-9 12-7zM198 384q9-1 7-12-3-9-12-7z" fill="#57a63a" {...line} />
          <path d="M163 386q-3-26 16-26t16 26z" fill={FROG} {...line} />
          <path d="M169 386q-1-14 10-14t10 14z" fill="#d6eca6" />
          <path d="M163 387q-6 0-6-3 5-3 12-1l1-9M195 387q6 0 6-3-5-3-12-1l-1-9" fill={FROG} {...line} />
          <path d="M157 361q0-10 22-10t22 10q0 11-22 11t-22-11z" fill={FROG} {...line} />
          <circle cx="167" cy="351" r="7" fill={FROG} {...line} />
          <circle cx="191" cy="351" r="7" fill={FROG} {...line} />
          <circle cx="167" cy="351" r="4.2" fill="#fff" {...thin} />
          <circle cx="191" cy="351" r="4.2" fill="#fff" {...thin} />
          <circle cx="167.5" cy="351.5" r="2" fill={INK} />
          <circle cx="190.5" cy="351.5" r="2" fill={INK} />
          <path d="M163 362q16 8 32 0" fill="none" {...line} />
        </>
      ),
    },
    {
      word: 'η μέλισσα',
      box: [230, 337, 66, 48],
      hits: [[224, 333, 78, 58]],
      accept: ['η μελισσούλα'],
      art: (
        <>
          <path d="M287 367l8 3-9 4z" fill={INK} {...line} />
          <path d="M263 357q-10-18 3-19 11 1 4 19zM268 357q3-18 16-14 8 8-13 16z" fill="#eaf6fb" {...line} />
          <path d="M247 370q0-14 20-14 21 0 22 14-1 14-22 14-20 0-20-14z" fill="#ffc933" {...line} />
          <path d="M259 357.500q5-1.5 7-1.5 4 14 0 28-3 0-7-1.5 3-12 0-25zM274 356.500q4 .5 7 2.5 3 11 0 22-3 2-7 2.5 3-13 0-27z" fill={INK} />
          <path d="M238 361q-1-9-7-9M244 360q1-9-3-12" fill="none" {...line} />
          <circle cx="231.5" cy="352" r="1.8" fill={INK} />
          <circle cx="240.5" cy="348" r="1.8" fill={INK} />
          <circle cx="243" cy="370" r="11" fill="#ffc933" {...line} />
          <circle cx="239" cy="368" r="2.2" fill={INK} />
          <path d="M236 375q4 3 7 0" fill="none" {...thin} />
        </>
      ),
    },
    {
      word: 'το κουνέλι',
      box: [313, 336, 42, 60],
      hits: [[307, 333, 53, 67]],
      accept: ['το κουνελάκι'],
      art: (
        <>
          <circle cx="350" cy="386" r="4.5" fill="#fff" {...line} />
          <path d="M318 394q-3-26 15-26t15 26z" fill="#d9d2c9" {...line} />
          <path d="M326 394q-1-15 7-15t7 15z" fill="#fff" />
          <path d="M326 359q-9-19-2-22 7 1 7 21zM340 359q9-19 2-22-7 1-7 21z" fill="#d9d2c9" {...line} />
          <path d="M327 354q-4-10-2-13 3 3 4 13zM339 354q4-10 2-13-3 3-4 13z" fill="#f0a9b4" />
          <ellipse cx="333" cy="367" rx="13" ry="11" fill="#d9d2c9" {...line} />
          <circle cx="328" cy="365" r="1.9" fill={INK} />
          <circle cx="338" cy="365" r="1.9" fill={INK} />
          <path d="M331 369h4l-2 2.500z" fill="#e8577e" />
          <path d="M333 371.500v2M329.5 373q1.5 2 3.5.5 2 1.5 3.5-.5" fill="none" {...thin} />
          <path d="M314 394q0-5 7-5t8 5zM337 394q0-5 7-5t8 5z" fill="#fff" {...line} />
        </>
      ),
    },
  ],
}
