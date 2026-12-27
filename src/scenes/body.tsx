import type { Scene } from '../lib/scenes'
import { INK, line, thin } from './pen'

/** Drawn for this app. A large face, a large hand and a whole child. Objects are listed from back to front. */

const SKIN = '#f3c9a5'
const SKIN_DARK = '#dda47c'
const HAIR = '#8a5230'
const HAIR_DARK = '#6b3f22'
const SHIRT = '#4f9a94'
const SHIRT_DARK = '#3b7d78'
const SHIRT_LIGHT = '#a9d8cf'
const SHORTS = '#3f7fb5'

const backdrop = (
  <>
    <rect width="360" height="350" fill="#e9efe2" />
    <rect y="350" width="360" height="50" fill="#d9b083" />
    <path d="M0 350h360" {...line} />
    <rect x="5" y="5" width="198" height="275" rx="10" fill="#d5edf6" {...line} />
    <rect x="5" y="288" width="198" height="107" rx="10" fill="#fbe7b4" {...line} />
    <ellipse cx="282" cy="388" rx="54" ry="6" fill="#c0935f" />
  </>
)

export const body: Scene = {
  id: 'body',
  title: 'Το σώμα',
  about: 'тело',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'το κεφάλι', 'το χέρι', 'το μάτι', 'το πόδι', 'η μύτη',
    'η κοιλιά', 'το αυτί', 'το δάχτυλο', 'τα μαλλιά', 'ο λαιμός',
    'το στόμα', 'το γόνατο', 'το δόντι', 'ο ώμος', 'το μέτωπο',
    'το στήθος', 'ο αγκώνας',
  ],
  objects: [
    {
      word: 'ο λαιμός',
      box: [76, 219, 56, 34],
      hits: [[70, 219, 68, 45], [263, 66, 38, 34]],
      ru: 'шея',
      phrase: 1,
      needsRoom: true,
      art: (
        <>
          <path d="M272 76h20v24h-20z" fill={SKIN_DARK} {...line} />
          <path d="M78 200v40q-4 10-26 16v23h104v-23q-22-6-26-16v-40z" fill={SKIN} {...line} />
          <path d="M79 206h50v18q-25 14-50 0z" fill={SKIN_DARK} />
          <path d="M84 259q10 1 15 6M124 259q-10 1-15 6" fill="none" {...thin} stroke={SKIN_DARK} strokeWidth="2" />
        </>
      ),
    },
    {
      word: 'το αυτί',
      box: [11, 99, 23, 42],
      hits: [[0, 94, 34, 54], [174, 94, 34, 54]],
      accept: ['το αφτί'],
      needsRoom: true,
      art: (
        <>
          <path d="M36 104q-8-7-17-3-9 5-6 19 3 19 14 20 7 0 9-7zM172 104q8-7 17-3 9 5 6 19-3 19-14 20-7 0-9-7z" fill={SKIN} {...line} />
          <path d="M30 109q-8-4-10 3-1 6 3 8 4 3 2 9M178 109q8-4 10 3 1 6-3 8-4 3-2 9" fill="none" {...line} stroke="#b97a54" />
          <circle cx="254" cy="50" r="6" fill={SKIN} {...line} />
          <circle cx="310" cy="50" r="6" fill={SKIN} {...line} />
        </>
      ),
    },
    {
      word: 'το κεφάλι',
      box: [247, 9, 70, 75],
      hits: [[244, 5, 76, 79], [34, 50, 140, 169], [31, 148, 146, 71]],
      accept: ['η κεφαλή'],
      needsRoom: true,
      art: (
        <>
          <path d="M31 92q0-62 73-62t73 62v42q-3 86-73 86T31 134z" fill={SKIN} {...line} />
          <ellipse cx="51" cy="149" rx="12" ry="8" fill="#eda58d" />
          <ellipse cx="157" cy="149" rx="12" ry="8" fill="#eda58d" />
          <path d="M98 211q6 2 12 0" fill="none" {...thin} stroke={SKIN_DARK} strokeWidth="2" />
          <path d="M255 42q0-22 27-22t27 22v10q-2 31-27 31t-27-31z" fill={SKIN} {...line} />
          <circle cx="272" cy="51" r="2.4" fill={INK} />
          <circle cx="292" cy="51" r="2.4" fill={INK} />
          <path d="M281 57q-2 4 2 4" fill="none" {...thin} />
          <path d="M273 67q9 7 18 0" fill="none" {...line} />
          <ellipse cx="265" cy="60" rx="4" ry="2.6" fill="#eda58d" />
          <ellipse cx="299" cy="60" rx="4" ry="2.6" fill="#eda58d" />
          <path d="M253 46q-7-27 13-32 4-6 14-4 9-4 17 2 20 5 14 34-5-4-5-12-12 2-20-4-10 6-26 4-1 8-7 12z" fill={HAIR} {...line} />
        </>
      ),
    },
    {
      word: 'τα μαλλιά',
      box: [22, 11, 164, 43],
      hits: [[18, 6, 172, 48], [4, 54, 38, 40], [166, 54, 38, 40]],
      phrase: 1,
      needsRoom: true,
      art: (
        <>
          <path d="M31 104q-14-26-6-47 5-19 24-24 7-17 26-14 14-12 30-5 14-7 28 3 18-2 24 15 19 5 26 26 6 20-6 46-7-7-7-24-3-15-11-23-28 5-49-9-26 16-60 9-9 8-12 24 0 14-7 23z" fill={HAIR} {...line} />
          <path d="M50 46q2-15 17-18M80 42q2-14 16-20M118 39q14 5 27 3M127 25q14 2 19 11M34 74q-2-14 6-23M173 70q0-11-6-19" fill="none" {...line} stroke={HAIR_DARK} />
          <path d="M60 33q7-7 14-7M108 22q7-3 13-1" fill="none" stroke="#b9764a" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το μέτωπο',
      box: [52, 60, 104, 23],
      hits: [[42, 54, 124, 34]],
      accept: ['το κούτελο'],
      phrase: 1,
      needsRoom: true,
      art: <path d="M76 69q28-7 56 0" fill="none" stroke="#fbe0c8" strokeWidth="5" strokeLinecap="round" />,
    },
    {
      word: 'το μάτι',
      box: [47, 96, 38, 32],
      hits: [[40, 86, 46, 44], [122, 86, 46, 44]],
      accept: ['το ματάκι'],
      needsRoom: true,
      art: (
        <>
          <path d="M48 113q18-32 36 0-18 27-36 0zM124 113q18-32 36 0-18 27-36 0z" fill="#fff" {...line} />
          <circle cx="66" cy="110" r="10" fill="#4c8f5b" {...thin} />
          <circle cx="142" cy="110" r="10" fill="#4c8f5b" {...thin} />
          <circle cx="66" cy="110" r="5.4" fill={INK} />
          <circle cx="142" cy="110" r="5.4" fill={INK} />
          <circle cx="69.5" cy="106.5" r="2.8" fill="#fff" />
          <circle cx="145.5" cy="106.5" r="2.8" fill="#fff" />
          <path d="M48 113q18-32 36 0M124 113q18-32 36 0" fill="none" {...line} strokeWidth="2.6" />
          <path d="M50 90q14-8 29-2M158 90q-14-8-29-2" fill="none" {...line} stroke={HAIR_DARK} strokeWidth="4.5" />
        </>
      ),
    },
    {
      word: 'η μύτη',
      box: [90, 120, 28, 30],
      hits: [[86, 104, 36, 49]],
      accept: ['η μυτούλα'],
      needsRoom: true,
      art: (
        <>
          <path d="M100 122q-2 8-7 13-5 9 3 12 4 0 8 2 4-2 8-2 8-3 3-12-5-5-7-13z" fill="#eebb95" />
          <path d="M93 135q-5 9 3 12M112 147q8-3 3-12M98 146q6 5 12 0" fill="none" {...line} />
          <path d="M104 126v10" stroke="#fbe0c8" strokeWidth="4" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το στόμα',
      box: [59, 159, 90, 48],
      hits: [[54, 153, 100, 59]],
      needsRoom: true,
      art: (
        <>
          <path d="M62 162q42 10 84 0-2 42-42 42t-42-42z" fill="#7c2f2f" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
          <path d="M62 162q42 10 84 0-2 42-42 42t-42-42z" fill="#7c2f2f" stroke="#d9695f" strokeWidth="4" strokeLinejoin="round" />
          <path d="M82 198q8-6 22-4 14-2 22 4-9 4.5-22 4.5t-22-4.5z" fill="#ec8d87" />
        </>
      ),
    },
    {
      word: 'το δόντι',
      box: [90, 168, 14, 21],
      hits: [[81, 163, 46, 34]],
      accept: ['το δοντάκι'],
      phrase: 1,
      needsRoom: true,
      art: <path d="M80 167.5l10.5 1v13.5q0 3-3 3h-4q-3 0-3-3zM128 167.5l-10.5 1v13.5q0 3 3 3h4q3 0 3-3zM90.5 168.5h13.5v17q0 3-3 3h-7.5q-3 0-3-3zM104 168.5h13.5v17q0 3-3 3h-7.5q-3 0-3-3z" fill="#fff" {...thin} />,
    },
    {
      word: 'το πόδι',
      box: [240, 194, 41, 196],
      hits: [[236, 188, 92, 208]],
      needsRoom: true,
      art: (
        <>
          <path d="M254 236l2 128q0 8-9 13-9 4-7 9 1 3 7 3h20q9 0 9-8l3-145zM310 236l-2 128q0 8 9 13 9 4 7 9-1 3-7 3h-20q-9 0-9-8l-3-145z" fill={SKIN} {...line} />
          <path d="M246 384v4M251 384v4M318 384v4M313 384v4" {...thin} />
          <path d="M249 184h66l3 60h-32l-4-26-4 26h-32z" fill={SHORTS} {...line} />
          <path d="M282 194v24M247 238h31M286 238h32" fill="none" {...thin} stroke="#2c5f8a" />
        </>
      ),
    },
    {
      word: 'το γόνατο',
      box: [253, 282, 27, 27],
      hits: [[247, 277, 35, 38], [282, 277, 35, 38]],
      needsRoom: true,
      art: (
        <>
          <ellipse cx="267" cy="295" rx="8" ry="9" fill="#eda58d" fillOpacity=".7" />
          <ellipse cx="297" cy="295" rx="8" ry="9" fill="#eda58d" fillOpacity=".7" />
          <path d="M260 301q7 6 14 0M290 301q7 6 14 0M261 288q6-4 12 0M291 288q6-4 12 0" fill="none" {...line} stroke="#b97a54" />
        </>
      ),
    },
    {
      word: 'το χέρι',
      box: [210, 96, 45, 125],
      hits: [[208, 92, 38, 134], [318, 92, 41, 112], [6, 300, 114, 94]],
      accept: ['το χεράκι'],
      needsRoom: true,
      art: (
        <>
          <path d="M250 104l-24 88" stroke={INK} strokeWidth="19" strokeLinecap="round" />
          <path d="M230 194l9 9M228.5 197l2.5 15.5M225.5 198l.5 18M222.5 198l-1.5 17M220.5 195l-4 15.5" stroke={INK} strokeWidth="6.8" strokeLinecap="round" />
          <path d="M250 104l-24 88" stroke={SKIN} strokeWidth="15.8" strokeLinecap="round" />
          <path d="M230 194l9 9M228.5 197l2.5 15.5M225.5 198l.5 18M222.5 198l-1.5 17M220.5 195l-4 15.5" stroke={SKIN} strokeWidth="4" strokeLinecap="round" />
          <path d="M314 104l30 48-32 28" fill="none" stroke={INK} strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M314 104l30 48-32 28" fill="none" stroke={SKIN} strokeWidth="15.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ),
    },
    {
      word: 'ο αγκώνας',
      box: [331, 138, 24, 28],
      hits: [[320, 134, 39, 40]],
      needsRoom: true,
      art: <path d="M347 146q4 6 0 12" fill="none" {...line} stroke="#b97a54" />,
    },
    {
      word: 'το δάχτυλο',
      box: [114, 300, 69, 29],
      hits: [[118, 291, 84, 102], [74, 290, 46, 34]],
      accept: ['το δάκτυλο', 'ο δείκτης'],
      phrase: 1,
      needsRoom: true,
      art: (
        <>
          <path d="M108 324l64-14M110 340l74-4M108 356l70 6M102 369l56 12M68 330l29-26" stroke={INK} strokeWidth="19.2" strokeLinecap="round" />
          <path d="M5.5 324q31 3 52.5-1 18-13 45-8 14 6 14 26 0 28-12 34-28 6-50-9-20-5-49.5-2" fill={SKIN} {...line} strokeWidth="3.2" />
          <path d="M108 324l64-14M110 340l74-4M108 356l70 6M102 369l56 12M68 330l29-26" stroke={SKIN} strokeWidth="16" strokeLinecap="round" />
          <path d="M5.5 324q31 3 52.5-1 18-13 45-8 14 6 14 26 0 28-12 34-28 6-50-9-20-5-49.5-2z" fill={SKIN} />
          <path d="M136 310l3 15M156 305l3 15M143 331l1 15M165 330l1 15M137 351l-1 15M159 353l-1 15M129 367l-3 15" {...thin} stroke={SKIN_DARK} />
          <path d="M76 322q24 8 14 46M112 334q-10 12-34 12M112 354q-10 5-20 4" fill="none" {...line} stroke={SKIN_DARK} />
          <path d="M5 316v56" {...line} />
        </>
      ),
    },
    {
      word: 'η κοιλιά',
      box: [247, 142, 70, 48],
      hits: [[246, 141, 72, 49]],
      accept: ['η κοιλίτσα'],
      needsRoom: true,
      art: (
        <>
          <path d="M250 134h64q6 28 2 56-34 7-68 0-4-28 2-56z" fill={SHIRT_LIGHT} {...line} />
        </>
      ),
    },
    {
      word: 'το στήθος',
      box: [262, 98, 40, 42],
      hits: [[263, 94, 38, 47], [248, 107, 68, 34]],
      accept: ['ο θώρακας'],
      needsRoom: true,
      art: (
        <>
          <path d="M268 90q14 12 28 0l19 7-1 44h-64l-1-44z" fill={SHIRT} {...line} />
          <path d="M268 90q14 12 28 0" fill="none" stroke={SHIRT_DARK} strokeWidth="4" />
        </>
      ),
    },
    {
      word: 'ο ώμος',
      box: [235, 91, 30, 27],
      hits: [[228, 88, 35, 35], [301, 88, 35, 35], [6, 238, 64, 41], [138, 238, 64, 41]],
      needsRoom: true,
      art: (
        <>
          <path d="M268 90q-18 2-26 10-5 6-9 22l18 6 5-14M296 90q18 2 25 9 6 6 13 18l-15 12-11-15" fill={SHIRT} {...line} />
          <path d="M236 117l16 5M330 114l-13 10" {...thin} stroke={SHIRT_DARK} strokeWidth="2" />
          <path d="M5 270v-4q7-13 31-17l29-8q8 28 39 30 31-2 39-30l29 8q24 4 31 17v4q0 10-10 10H15q-10 0-10-10z" fill={SHIRT} {...line} />
          <path d="M60 244q10 31 44 32 34-1 44-32" fill="none" stroke={SHIRT_DARK} strokeWidth="3" />
        </>
      ),
    },
  ],
}
