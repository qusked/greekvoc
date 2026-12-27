import type { Scene } from '../lib/scenes'
import { INK, line, thin, WOOD } from './pen'

/** Drawn for this app. Objects are listed from back to front. */

const CORAL = '#e2604a'
const YELLOW = '#f2c14b'

const backdrop = (
  <>
    <rect width="360" height="110" fill="#c9e8f3" />
    <rect y="78" width="360" height="30" fill="#e0f2f5" />
  </>
)

export const beach: Scene = {
  id: 'beach',
  title: 'Παραλία',
  about: 'пляж',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'η θάλασσα', 'ο ήλιος', 'η ομπρέλα', 'η βάρκα', 'το καπέλο',
    'η άμμος', 'το παγωτό', 'το πλοίο', 'τα γυαλιά', 'το πουλί',
    'το μαγιό', 'το σύννεφο', 'η πετσέτα', 'το νησί', 'η μπάλα',
    'το κύμα', 'η ξαπλώστρα', 'το δελφίνι', 'το αντηλιακό', 'ο βράχος',
  ],
  objects: [
    {
      word: 'ο ήλιος',
      box: [8, 6, 64, 64],
      hits: [[0, 0, 84, 74]],
      art: (
        <>
          <path d="M40 8v8M40 60v8M10 38h8M62 38h8M18.8 16.8l5.6 5.6M55.6 53.6l5.6 5.6M18.8 59.2l5.6-5.6M55.6 22.4l5.6-5.6" stroke={INK} strokeWidth="6.4" strokeLinecap="round" />
          <path d="M40 8v8M40 60v8M10 38h8M62 38h8M18.8 16.8l5.6 5.6M55.6 53.6l5.6 5.6M18.8 59.2l5.6-5.6M55.6 22.4l5.6-5.6" stroke="#f7a934" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="40" cy="38" r="17" fill="#ffd95e" {...line} />
          <path d="M29 36q2-8 9-9" fill="none" stroke="#fff3c4" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το σύννεφο',
      box: [175, 11, 86, 42],
      hits: [[168, 4, 100, 54]],
      accept: ['το συννεφάκι'],
      ru: 'облако',
      phrase: 1,
      art: (
        <>
          <path d="M190 52q-14 0-14-11t13-11q1-12 14-12 5-6 14-6 14 0 18 13 13-2 15 9 10 1 10 9t-11 9z" fill="#fff" {...line} />
          <path d="M187 46h60q5 0 7-3" fill="none" stroke="#cfe0ea" strokeWidth="4" strokeLinecap="round" />
          <path d="M203 28q3-4 8-3M222 21q5 2 6 7" fill="none" {...thin} stroke="#b9cdd8" />
        </>
      ),
    },
    {
      word: 'το νησί',
      box: [229, 64, 129, 44],
      hits: [[222, 59, 138, 49]],
      accept: ['το νησάκι'],
      phrase: 1,
      art: (
        <>
          <path d="M230 107q10-14 26-17 14-22 32-24 16-2 26 13 12-5 22 6 14 4 21 22z" fill="#a9bd7c" {...line} />
          <path d="M288 66q16-2 26 13 12-5 22 6 14 4 21 22h-48q4-22-21-41z" fill="#8fa868" />
          <path d="M230 107q4-6 9-9 20 4 48 1 34 3 62-2 5 4 8 10z" fill="#d8b98a" />
          <path d="M268 101v-9h9v9zM279 101V88h11v13zM292 101v-8h10v8z" fill="#fff" {...thin} />
          <path d="M280 88q4.5-8 9 0z" fill="#3f7fb5" {...thin} />
          <path d="M271 96v2M283 93v3M297 96v2" {...thin} stroke="#3f7fb5" />
          <path d="M230 107q10-14 26-17 14-22 32-24 16-2 26 13 12-5 22 6 14 4 21 22z" fill="none" {...line} />
        </>
      ),
    },
    {
      word: 'η θάλασσα',
      box: [0, 106, 360, 100],
      frames: [[106, 164, 74, 30]],
      hits: [[0, 106, 360, 98]],
      needsRoom: true,
      accept: ['το νερό'],
      art: (
        <>
          <rect y="106" width="360" height="112" fill="#58b4d6" />
          <rect y="106" width="360" height="18" fill="#3f97c2" />
          <path d="M0 180q90-10 180 0t180-4v40H0z" fill="#7cc9df" />
          <path d="M0 106.4h360" {...thin} />
          <path d="M172 116h16M204 111h12M14 134h18M118 140h20M158 133h12M112 166q5-4 10 0t10 0M146 180q5-4 10 0t10 0M196 188q5-4 10 0t10 0M330 124h14M250 126h12M236 176q5-4 10 0t10 0M124 192h14" fill="none" stroke="#d3eef6" strokeWidth="2" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η άμμος',
      box: [0, 200, 360, 200],
      frames: [[168, 214, 102, 30]],
      hits: [[0, 204, 360, 196]],
      needsRoom: true,
      accept: ['η αμμουδιά', 'η παραλία'],
      art: (
        <>
          <path d="M0 206q45-9 90-2t90 1 90 0 90-1v196H0z" fill="#f1d9a5" />
          <path d="M0 206q45-9 90-2t90 1 90 0 90-1v8q-45-5-90 2t-90-1-90-1-90 2z" fill="#dcbf87" />
          <path d="M0 204q45-9 90-2t90 1 90 0 90-1" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="square" />
          <path d="M176 224h.1M196 236h.1M214 222h.1M238 238h.1M254 224h.1M184 262h.1M176 288h.1M206 292h.1M288 292h.1M350 262h.1M352 292h.1M10 350h.1M66 360h.1M84 386h.1M70 392h.1M170 350h.1M166 386h.1M8 262h.1M130 268h.1M286 244h.1M10 392h.1" stroke="#cda667" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M200 228q10-4 20 0M222 296q10-4 20 0M56 374q10-4 20 0" fill="none" stroke="#dcbf87" strokeWidth="2" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το πουλί',
      box: [98, 26, 62, 36],
      hits: [[90, 18, 76, 50]],
      accept: ['ο γλάρος', 'το πουλάκι'],
      phrase: 1,
      art: (
        <>
          <path d="M112 47l-13 1 3 5-2 5 14-3z" fill="#fff" {...line} />
          <path d="M132 45q-2-14-16-18 0 12 6 20z" fill="#93a0b0" {...line} />
          <path d="M108 52q6-10 22-10 5-6 12-5 7 1 7 8 0 7-8 11-10 6-20 4-9-2-13-8z" fill="#fff" {...line} />
          <path d="M149 42l10 3-10 3z" fill="#f28a2e" {...thin} />
          <circle cx="143.5" cy="42.5" r="1.6" fill={INK} />
          <path d="M133 48q0-14-10-21-3 13-10 21 8 6 20 0z" fill="#b9c4cd" {...line} />
          <path d="M123 27q-3 6-5 11l9-5q-2-4-4-6z" fill="#54606a" {...thin} />
        </>
      ),
    },
    {
      word: 'το πλοίο',
      box: [35, 76, 122, 49],
      hits: [[28, 74, 134, 54]],
      accept: ['το καράβι', 'το φέρι', 'το φέρι μποτ', 'το φεριμπότ', 'το κρουαζιερόπλοιο'],
      art: (
        <>
          <path d="M64 88v-9q0-2 2-2h10q2 0 2 2v9z" fill={CORAL} {...line} />
          <path d="M64.8 82h12.4" stroke="#fff" strokeWidth="3" />
          <path d="M54 97v-9h64l7 9z" fill="#fff" {...line} />
          <path d="M44 107V97h88l7 10z" fill="#fff" {...line} />
          <path d="M108 88v-6h11l3 6z" fill="#fff" {...line} />
          <path d="M60 92.5h48" stroke="#5a93b8" strokeWidth="3" strokeDasharray="4 3" />
          <path d="M51 102h76" stroke="#5a93b8" strokeWidth="3.5" strokeDasharray="5 4" />
          <path d="M36 107h120q-7 5-11 16H45q-7-6-9-16z" fill="#2f5f8f" {...line} />
          <path d="M40 112h107" stroke="#fff" strokeWidth="2" />
          <path d="M40 123q6-4 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0 12 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το δελφίνι',
      box: [181, 112, 70, 54],
      hits: [[176, 130, 42, 38], [196, 109, 58, 38]],
      accept: ['το δελφινάκι'],
      art: (
        <>
          <path d="M213 124q1-8-5-11 13 0 18 9z" fill="#4a718f" {...line} />
          <path d="M194 152q-10-3-12 5 7-1 11 3 4 4 9 1 0-6-4-10z" fill="#5d87a6" {...line} />
          <path d="M194 154q0-32 29-33 13 0 18 11l8 7q2 4-3 4l-10-1q-24-4-35 14-4 2-7-2z" fill="#6b98b8" {...line} />
          <path d="M236 142q-24-4-35 14 1-24 24-22 8 0 11 8z" fill="#e4eef3" />
          <path d="M194 154q0-32 29-33 13 0 18 11l8 7q2 4-3 4l-10-1q-24-4-35 14-4 2-7-2z" fill="none" {...line} />
          <path d="M221 137q-3 10-11 12 0-9 4-13z" fill="#4a718f" {...line} />
          <circle cx="234" cy="132" r="1.7" fill={INK} />
          <path d="M248 141q-6 0-10-2" fill="none" {...thin} />
          <path d="M184 164q6-4 12 0t12 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η βάρκα',
      box: [263, 132, 90, 43],
      hits: [[258, 126, 100, 52]],
      accept: ['η βαρκούλα', 'το βαρκάκι'],
      art: (
        <>
          <path d="M265 143q42 14 86-3-4 26-16 32h-52q-13-6-18-29z" fill="#fff" {...line} />
          <path d="M265 143q42-10 86-3-42 18-86 3z" fill="#8a5a34" {...line} />
          <path d="M289 139l3 10h10l-2-11zM319 137l-2 11h10l4-9z" fill={WOOD} {...thin} />
          <path d="M267 150q41 13 81-3l-2 8q-39 13-76 2z" fill={CORAL} {...thin} />
          <path d="M273 163q35 6 67 0l-5 9h-52q-6-3-10-9z" fill="#3f7fb5" {...thin} />
          <path d="M296 134l22 28" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M296 134l22 28" stroke="#e8b878" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M315 160q5-2 8 2l4 7q0 4-4 4-4-1-6-5z" fill="#e8b878" {...line} />
          <path d="M270 173q6-4 12 0t12 0 12 0 12 0 12 0 12 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το κύμα',
      box: [5, 144, 94, 54],
      hits: [[0, 166, 60, 34], [36, 140, 66, 60]],
      phrase: 1,
      art: (
        <>
          <path d="M6 196q26-5 35-28 9-22 30-22 23 1 25 23-7-9-17-7-11 3-9 15 3 15 28 19z" fill="#2f86b8" {...line} />
          <path d="M22 194q22-9 28-28 6-13 17-14M38 194q15-8 19-24 2-7 7-10M54 194q8-5 9-14" fill="none" stroke="#8fd0ea" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M43 166q-5-3-1-8 0-6 7-6 3-7 10-5 6-5 12-1 8-2 11 4 8 0 9 7 6 3 5 12-3 4-6 0-5 2-7-3-6 1-7-4-7 1-9-4-7 1-9-3-6 1-7 5-4 6-8 6z" fill="#fff" {...line} />
          <path d="M66 197q0-7 7-7 3-6 9-3 7-1 8 4 7 0 8 6z" fill="#fff" {...line} />
        </>
      ),
    },
    {
      word: 'ο βράχος',
      box: [280, 182, 80, 54],
      hits: [[278, 202, 82, 37], [300, 180, 60, 36]],
      accept: ['η πέτρα'],
      ru: 'скала, большой камень',
      art: (
        <>
          <path d="M282 234h76" stroke="#d2b27a" strokeWidth="4" strokeLinecap="round" />
          <path d="M285 233l5-23 14-8 7-16 18-3 14 13 9 20 4 17z" fill="#9b9a97" {...line} />
          <path d="M304 202l7-16 18-3-6 17zM290 210l14-8 19-2-9 14z" fill="#c4c3bf" />
          <path d="M343 196l9 20 4 17h-27l-6-33 6-17z" fill="#7d7c7b" />
          <path d="M285 233l5-23 14-8 7-16 18-3 14 13 9 20 4 17z" fill="none" {...line} />
          <path d="M290 210l24 4 9-14 6-17M304 202l19-2M314 214l-3 19M323 200l8 22 10 4" fill="none" {...thin} />
        </>
      ),
    },
    {
      word: 'η ομπρέλα',
      example: ['Κάθομαι κάτω από την *ομπρέλα*, γιατί ο ήλιος καίει.', 'Я сижу под зонтом, потому что солнце печёт.'],
      box: [7, 206, 146, 109],
      frames: [[7, 206, 146, 50]],
      hits: [[2, 203, 156, 56], [62, 256, 34, 46]],
      accept: ['η ομπρέλα θαλάσσης', 'η ομπρέλα παραλίας'],
      ru: 'зонт (пляжный)',
      art: (
        <>
          <path d="M80 250v61" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M80 250v61" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path d="M80 207v6" {...line} strokeWidth="5" />
          <path d="M8 254q8-43 72-43t72 43q-12-7-24 0-12-7-24 0-12-7-24 0-12-7-24 0-12-7-24 0-12-7-24 0z" fill={CORAL} {...line} />
          <path d="M80 211q-38 4-48 43 12-7 24 0 3-32 24-43zM80 211q38 4 48 43-12-7-24 0-3-32-24-43z" fill="#fff" {...thin} />
          <path d="M8 254q8-43 72-43t72 43q-12-7-24 0-12-7-24 0-12-7-24 0-12-7-24 0-12-7-24 0-12-7-24 0z" fill="none" {...line} />
        </>
      ),
    },
    {
      word: 'η ξαπλώστρα',
      box: [11, 273, 152, 65],
      hits: [[6, 268, 52, 72], [58, 299, 108, 41]],
      accept: ['η σεζλόνγκ', 'η σεζ λονγκ'],
      art: (
        <>
          <path d="M26 336q66-5 130 0" stroke="#dcbf87" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M34 292l-6 42M62 314l-8 20M144 314v20" {...line} strokeWidth="7" />
          <path d="M34 292l-6 42M62 314l-8 20M144 314v20" stroke={WOOD} strokeWidth="4" strokeLinecap="round" />
          <path d="M14 280l44 33h102" fill="none" {...line} strokeWidth="8" />
          <path d="M14 280l44 33h102" fill="none" stroke={WOOD} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 274q-6 0-4 6l42 30h100q5 0 5-4t-5-4H64z" fill="#4f9a94" {...line} />
          <path d="M31 282l-5 5M44 292l-5 5M57 301l-4 6M80 302v8M98 302v8M116 302v8M134 302v8" {...thin} stroke="#d5efe9" strokeWidth="2.5" />
        </>
      ),
    },
    {
      word: 'η πετσέτα',
      example: ['Άπλωσα την *πετσέτα* μου στην άμμο.', 'Я расстелил своё полотенце на песке.'],
      box: [181, 304, 175, 88],
      hits: [[190, 300, 160, 46], [178, 344, 182, 52]],
      accept: ['η πετσέτα θαλάσσης'],
      art: (
        <>
          <path d="M202 306h136l17 80H183z" fill="#fff" {...line} />
          <path d="M202 306h16l-15 80h-20zM322 306h16l17 80h-20z" fill="#8f6bb3" />
          <path d="M229 306h7l-9 80h-9zM304 306h7l9 80h-9z" fill={YELLOW} />
          <path d="M202 306h136l17 80H183z" fill="none" {...line} />
          <path d="M186 387v4M196 387v4M206 387v4M216 387v4M226 387v4M236 387v4M246 387v4M256 387v4M266 387v4M276 387v4M286 387v4M296 387v4M306 387v4M316 387v4M326 387v4M336 387v4M346 387v4" {...thin} stroke="#8f6bb3" strokeWidth="2.2" />
        </>
      ),
    },
    {
      word: 'το μαγιό',
      box: [212, 311, 42, 63],
      hits: [[206, 306, 54, 72]],
      accept: ['το ολόσωμο μαγιό'],
      ru: 'купальник',
      art: (
        <>
          <path d="M217 312q1 14 7 18 9 6 18 0 6-4 7-18l3 0q1 16-2 26-3 8 1 16l2 6q-12 2-15 13h-10q-3-11-15-13l2-6q4-8 1-16-3-10-2-26z" fill="#d9477a" {...line} />
          <path d="M218.6 337.4q14.4 5 28.8 0M219.4 345.4q13.6 4.4 27.2 0" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'τα γυαλιά',
      example: ['Στην παραλία φοράω *γυαλιά* ηλίου.', 'На пляже я ношу солнечные очки.'],
      box: [270, 324, 62, 30],
      hits: [[264, 316, 74, 44]],
      accept: ['τα γυαλιά ηλίου'],
      ru: 'очки (солнечные)',
      art: (
        <>
          <path d="M273 334l7-9h9M329 334l-7-9h-9" fill="none" {...line} strokeWidth="3" />
          <path d="M271 333h26q1 19-13 19-13 0-13-19zM305 333h26q0 19-13 19-14 0-13-19z" fill="#3a4a58" {...line} strokeWidth="2.6" />
          <path d="M296 336q5-5 10 0" fill="none" {...line} strokeWidth="3" />
          <path d="M277 344l6-7M311 344l6-7" stroke="#a9c4d6" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το καπέλο',
      box: [200, 252, 74, 36],
      hits: [[194, 247, 86, 46]],
      accept: ['το ψάθινο καπέλο', 'η ψάθα', 'το καπελάκι'],
      ru: 'шляпа',
      art: (
        <>
          <ellipse cx="237" cy="277" rx="36" ry="10" fill="#eec577" {...line} />
          <path d="M216 276q-1-23 21-23t21 23q-21 7-42 0z" fill="#f6d692" {...line} />
          <path d="M216 269q21 7 42 0v7q-21 7-42 0z" fill={CORAL} {...thin} />
          <path d="M224 262q3-5 8-6M208 278q3 4 12 6M254 284q8-1 12-5" fill="none" {...thin} stroke="#c2933f" />
        </>
      ),
    },
    {
      word: 'η μπάλα',
      example: ['Τα παιδιά παίζουν με την *μπάλα* στην παραλία.', 'Дети играют с мячом на пляже.'],
      box: [302, 247, 42, 44],
      hits: [[295, 241, 56, 54]],
      accept: ['το τόπι', 'η μπάλα θαλάσσης'],
      art: (
        <>
          <ellipse cx="323" cy="288" rx="16" ry="2.5" fill="#dcbf87" />
          <circle cx="323" cy="268" r="20" fill="#fff" {...line} />
          <path d="M317 261q-10-6-10-5 6-8 16-8 0 4-6 13zM317 261q14 0 25 4 2 10-6 17-6-12-19-21zM317 261q-1 14 3 27-12-1-16-13 5-9 13-14z" fill="#3f7fb5" {...thin} />
          <path d="M317 261q6-9 6-13 12 0 19 17-11-4-25-4z" fill={YELLOW} {...thin} />
          <path d="M317 261q-1 14 3 27 9 1 16-6-6-12-19-21z" fill={CORAL} {...thin} />
          <circle cx="317" cy="261" r="3" fill="#fff" {...thin} />
          <circle cx="323" cy="268" r="20" fill="none" {...line} />
        </>
      ),
    },
    {
      word: 'το αντηλιακό',
      box: [22, 343, 30, 54],
      hits: [[14, 341, 46, 59]],
      accept: ['το αντιηλιακό', 'η αντηλιακή κρέμα', 'η αντιηλιακή κρέμα'],
      art: (
        <>
          <path d="M20 396h34" stroke="#dcbf87" strokeWidth="3" strokeLinecap="round" />
          <rect x="30" y="344" width="14" height="10" rx="2" fill="#fff" {...line} />
          <path d="M23 362q0-8 8-8h12q8 0 8 8v30q0 4-4 4H27q-4 0-4-4z" fill="#f28a2e" {...line} />
          <path d="M23.8 382h26.4" stroke="#fff" strokeWidth="4" />
          <path d="M37 360v3M37 375v3M28 369h3M43 369h3M30.6 362.6l2 2M41.4 373.4l2 2M30.6 375.4l2-2M41.4 364.6l2-2" stroke="#fff3c4" strokeWidth="2" strokeLinecap="round" />
          <circle cx="37" cy="369" r="4" fill="#ffd95e" {...thin} />
        </>
      ),
    },
    {
      word: 'το παγωτό',
      box: [108, 342, 34, 56],
      hits: [[98, 341, 54, 59]],
      accept: ['το παγωτό χωνάκι', 'το χωνάκι'],
      phrase: 1,
      art: (
        <>
          <path d="M112 366h26l-13 31z" fill="#e0a050" {...line} />
          <path d="M117 368l12 18M126 368l8 9M133 368l-12 18M124 368l-8 9" {...thin} stroke="#b06f2a" />
          <circle cx="117.5" cy="361" r="9" fill="#f7a3b5" {...line} />
          <circle cx="132.5" cy="361" r="9" fill="#fff3d0" {...line} />
          <circle cx="125" cy="352" r="9.5" fill="#8a5636" {...line} />
          <path d="M119 350q1-4 5-4" fill="none" stroke="#c99a78" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M111 366q3 5 6 1 4 6 8 1 4 6 8 0 3 4 6-1z" fill="#f7a3b5" {...thin} />
          <path d="M108 398q8-1 12-5 5-3 10 0 4 4 12 5z" fill="#dcbf87" />
        </>
      ),
    },
  ],
}
