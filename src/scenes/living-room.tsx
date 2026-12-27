import type { Scene } from '../lib/scenes'
import { INK, line, thin, WOOD } from './pen'

/** Drawn for this app. Objects are listed from back to front. */

const SOFA = '#4f9a94'
const SOFA_DARK = '#3b7d78'
const CHAIR = '#e2a23b'
const CHAIR_DARK = '#c2842a'

const backdrop = (
  <>
    <rect width="360" height="222" fill="#e9efe2" />
    <path d="M24 0v222M72 0v222M120 0v222M168 0v222M216 0v222M264 0v222M312 0v222" stroke="#dfe7d6" strokeWidth="10" />
    <rect y="216" width="360" height="184" fill="#d9b083" />
    <path d="M0 244h360M0 280h360M0 326h360M80 222v22M250 222v22M30 244v36M330 244v36M90 280v46M280 326v74M50 326v74" stroke="#c59b6d" fill="none" />
    <rect y="212" width="360" height="8" fill="#fff" {...thin} />
  </>
)

export const livingRoom: Scene = {
  id: 'living-room',
  title: 'Σαλόνι',
  about: 'гостиная',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'ο καναπές', 'η γάτα', 'η πόρτα', 'το βιβλίο', 'το τζάκι',
    'η τηλεόραση', 'η μπάλα', 'το χαλί', 'η κιθάρα', 'ο καθρέφτης',
    'το φυτό', 'η πολυθρόνα', 'το κινητό', 'ο σκύλος', 'η φωτογραφία',
    'το μαξιλάρι', 'η λάμπα', 'το κλιματιστικό', 'το τραπέζι', 'η κουβέρτα',
  ],
  objects: [
    {
      word: 'η πόρτα',
      box: [5, 38, 60, 183],
      hits: [[0, 32, 72, 194]],
      art: (
        <>
          <path d="M6 220V39h58v181z" fill="#fff" {...line} />
          <rect x="12" y="45" width="46" height="175" fill="#b9764a" {...line} />
          <rect x="19" y="54" width="32" height="62" rx="2" fill="#a5663d" {...thin} />
          <rect x="19" y="140" width="32" height="66" rx="2" fill="#a5663d" {...thin} />
          <path d="M46 128h8" {...line} stroke="#f2c14b" strokeWidth="5" />
          <circle cx="53" cy="128" r="3.2" fill="#f2c14b" {...thin} />
        </>
      ),
    },
    {
      word: 'το κλιματιστικό',
      box: [86, 12, 76, 28],
      hits: [[78, 4, 90, 46]],
      accept: ['το ερκοντίσιον', 'το αιρκοντίσιον'],
      phrase: 1,
      art: (
        <>
          <rect x="87" y="13" width="74" height="22" rx="5" fill="#fff" {...line} />
          <path d="M93 29h62" {...line} stroke="#7f96a3" strokeWidth="3" />
          <path d="M94 20h18" {...thin} stroke="#b9c7cf" />
          <circle cx="152" cy="21" r="2" fill="#4cc38a" />
          <path d="M100 39q4-3 8 0t8 0M130 39q4-3 8 0t8 0" fill="none" stroke="#5db4e4" strokeWidth="2" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η φωτογραφία',
      box: [92, 58, 60, 46],
      hits: [[84, 52, 76, 60]],
      accept: ['το κάδρο', 'η κορνίζα', 'η εικόνα', 'ο πίνακας', 'η οικογενειακή φωτογραφία'],
      phrase: 1,
      art: (
        <>
          <rect x="93" y="59" width="58" height="44" rx="2" fill="#8a5a34" {...line} />
          <rect x="99" y="65" width="46" height="32" fill="#bfe0ee" {...thin} />
          <path d="M103 97q0-13 9-13t9 13zM123 97q0-13 9-13t9 13z" fill="#d9573f" />
          <path d="M123 97q0-13 9-13t9 13z" fill="#3f7fb5" />
          <path d="M116 97q0-9 6-9t6 9z" fill="#f2c14b" />
          <circle cx="112" cy="78" r="5.5" fill="#f3c9a5" {...thin} strokeWidth=".7" />
          <circle cx="132" cy="78" r="5.5" fill="#f3c9a5" {...thin} strokeWidth=".7" />
          <circle cx="122" cy="85" r="4" fill="#f3c9a5" {...thin} strokeWidth=".7" />
          <path d="M106.5 78q0-7 5.5-7t5.5 7q-2-3-5.5-3t-5.5 3z" fill="#5a3a22" />
          <path d="M126.5 77q1-6 5.5-6t5.5 6q-3-2-5.5-2t-5.5 2z" fill="#33251a" />
        </>
      ),
    },
    {
      word: 'ο καθρέφτης',
      box: [172, 18, 40, 80],
      hits: [[166, 10, 52, 92]],
      accept: ['ο καθρέπτης'],
      art: (
        <>
          <ellipse cx="192" cy="58" rx="19" ry="39" fill="#f2c14b" {...line} />
          <ellipse cx="192" cy="58" rx="14" ry="33.5" fill="#d5edf6" {...thin} />
          <path d="M184 62l14-20M184 74l16-23M190 80l11-16" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η τηλεόραση',
      box: [259, 40, 96, 62],
      hits: [[252, 32, 108, 74]],
      ru: 'телевизор',
      art: (
        <>
          <rect x="260" y="41" width="94" height="58" rx="4" fill="#2f3a42" {...line} />
          <rect x="265" y="46" width="84" height="46" fill="#8fd0ef" />
          <path d="M265 74h84v18h-84z" fill="#3f7fb5" />
          <path d="M271 82h12M296 86h14M326 80h14" stroke="#bfe0ee" strokeWidth="2" strokeLinecap="round" />
          <circle cx="334" cy="57" r="6" fill="#ffd95e" />
          <path d="M304 73V52l15 19zM302 73V57l-10 14z" fill="#fff" {...thin} strokeWidth=".8" />
          <path d="M288 75h34l-5 7h-24z" fill="#d9573f" {...thin} strokeWidth=".8" />
          <circle cx="307" cy="95.5" r="1.5" fill="#4cc38a" />
        </>
      ),
    },
    {
      word: 'το τζάκι',
      box: [265, 112, 92, 108],
      hits: [[264, 108, 96, 116]],
      art: (
        <>
          <rect x="271" y="122" width="80" height="97" fill="#c9674a" {...line} />
          <path d="M271 136h80M271 150h12M339 150h12M271 164h12M339 164h12M271 178h12M339 178h12M271 192h12M339 192h12M271 206h12M339 206h12M291 122v14M311 122v14M331 122v14" stroke="#eab29b" />
          <path d="M284 219v-52q0-22 27-22t27 22v52z" fill="#3a2a22" {...line} />
          <path d="M311 158q14 16 14 34 0 16-14 16t-14-16q0-10 6-16 0 7 4 8 5-10 4-26z" fill="#f28a2e" />
          <path d="M311 180q8 9 8 18 0 9-8 9t-8-9q0-8 8-18z" fill="#ffd95e" />
          <path d="M294 210l34-6M294 204l34 7" {...line} stroke="#8a5a34" strokeWidth="6" />
          <rect x="266" y="113" width="90" height="10" rx="2" fill={WOOD} {...line} />
        </>
      ),
    },
    {
      word: 'η λάμπα',
      box: [230, 68, 30, 153],
      hits: [[219, 62, 46, 162]],
      accept: ['το φωτιστικό', 'το φως', 'το λαμπατέρ', 'το φωτιστικό δαπέδου', 'η λάμπα δαπέδου'],
      ru: 'лампа, торшер',
      phrase: 1,
      art: (
        <>
          <path d="M245 100v114" {...line} strokeWidth="5" />
          <path d="M245 100v114" stroke="#f2c14b" strokeWidth="2.5" />
          <path d="M234 220q0-7 11-7t11 7z" fill="#54606a" {...line} />
          <path d="M250 101v14" {...thin} />
          <circle cx="250" cy="117" r="2" fill={INK} />
          <path d="M238 69h14l7 33h-28z" fill="#ffe9a8" {...line} />
          <path d="M241 74l-5 23" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'ο καναπές',
      box: [76, 120, 142, 105],
      hits: [[72, 114, 147, 114]],
      art: (
        <>
          <path d="M88 218v6M206 218v6" {...line} strokeWidth="6" />
          <path d="M88 180v-46q0-13 13-13h92q13 0 13 13v46z" fill={SOFA} {...line} />
          <path d="M147 122v56" {...thin} stroke={SOFA_DARK} />
          <rect x="92" y="174" width="110" height="24" rx="6" fill="#68b3ac" {...line} />
          <path d="M147 175v22" {...thin} stroke={SOFA_DARK} />
          <path d="M92 197h110v20H92z" fill={SOFA_DARK} {...line} />
          <path d="M77 162q0-10 9-10t9 10v56H77zM199 162q0-10 9-10t9 10v56h-18z" fill={SOFA} {...line} />
        </>
      ),
    },
    {
      word: 'το μαξιλάρι',
      example: ['Το κίτρινο *μαξιλάρι* είναι πάνω στον καναπέ.', 'Жёлтая подушка лежит на диване.'],
      box: [98, 139, 39, 38],
      hits: [[92, 132, 48, 48]],
      accept: ['η μαξιλάρα', 'το μαξιλαράκι'],
      art: (
        <>
          <path d="M100 141q17 5 35 0-4 17 0 34-18-4-35 0 4-17 0-34z" fill="#f2c14b" {...line} />
          <path d="M107 148q10 3 21 0M107 168q10-3 21 0" fill="none" stroke="#fff3df" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="117.5" cy="158" r="2.5" fill="#d9573f" />
        </>
      ),
    },
    {
      word: 'η κιθάρα',
      box: [160, 104, 34, 92],
      hits: [[152, 103, 48, 98]],
      art: (
        <g transform="rotate(9 177 150)">
          <path d="M177 112v40" stroke={INK} strokeWidth="8.5" />
          <path d="M177 112v40" stroke="#6b3f22" strokeWidth="5.5" />
          <path d="M172 106h10l-1 11h-8z" fill="#6b3f22" {...line} />
          <path d="M169.5 109h2M169.5 114h2.5M182 109h2.5M182 114h2.5" {...line} strokeWidth="2.5" />
          <path d="M177 146q12 0 11 10-1 5 2 8 5 5 3 14-3 14-16 14t-16-14q-2-9 3-14 3-3 2-8-1-10 11-10z" fill="#e59a4c" {...line} />
          <circle cx="177" cy="164" r="5.5" fill="#3a2a22" />
          <path d="M171 182h12" {...line} strokeWidth="3.5" />
          <path d="M175.5 114v67M178.5 114v67" stroke="#fff3df" strokeWidth=".8" />
        </g>
      ),
    },
    {
      word: 'το φυτό',
      box: [5, 232, 56, 84],
      hits: [[0, 227, 68, 92]],
      accept: ['η γλάστρα'],
      art: (
        <>
          <path d="M33 288V256M33 280q-12-4-16-18M33 278q12-4 17-18" fill="none" {...line} stroke="#3d7a45" strokeWidth="3" />
          <path d="M33 262q-12-14 0-29 12 15 0 29zM20 268q-17-4-14-22 16 4 14 22zM46 266q-2-18 14-21 2 18-14 21zM24 284q-14 4-19-9 14-5 19 9zM43 284q0-14 17-10-3 14-17 10z" fill="#5fae62" {...line} />
          <path d="M33 258v-18M18 264l-8-13M48 262l8-12" stroke="#3d7a45" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M17 290h32l-4 25H21z" fill="#d9774f" {...line} />
          <rect x="14" y="285" width="38" height="8" rx="2" fill="#e58d66" {...line} />
        </>
      ),
    },
    {
      word: 'το χαλί',
      box: [66, 246, 212, 138],
      hits: [[70, 242, 200, 146]],
      needsRoom: true,
      art: (
        <>
          <path d="M92 248h160l24 132H68z" fill="#b8434a" {...line} />
          <path d="M99 256h146l20 116H79z" fill="none" stroke="#f3d9a0" strokeWidth="4" />
          <path d="M106 266h132l15 96H91z" fill="#cf5b5d" />
          <path d="M106 352l8-8 8 8-8 8zM126 352l8-8 8 8-8 8zM232 352l8-8 8 8-8 8z" fill="#f3d9a0" />
          <path d="M70 381v5M84 381v5M98 381v5M112 381v5M126 381v5M140 381v5M154 381v5M168 381v5M182 381v5M196 381v5M210 381v5M224 381v5M238 381v5M252 381v5M266 381v5" stroke="#f3d9a0" strokeWidth="2.5" />
        </>
      ),
    },
    {
      word: 'το τραπέζι',
      example: ['Το βιβλίο είναι πάνω στο *τραπέζι*.', 'Книга лежит на столе.'],
      box: [108, 244, 128, 88],
      hits: [[102, 240, 140, 64], [102, 300, 34, 34], [208, 300, 34, 34]],
      accept: ['το τραπεζάκι'],
      ru: 'стол (журнальный: το τραπεζάκι)',
      art: (
        <>
          <path d="M118 300v28M226 300v28M134 300v16M210 300v16" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M118 300v28M226 300v28M134 300v16M210 300v16" stroke="#8a5a34" strokeWidth="5" strokeLinecap="round" />
          <path d="M124 246h96l15 48H109z" fill={WOOD} {...line} />
          <path d="M109 294h126v9H109z" fill="#a96f3a" {...line} />
          <path d="M119 262h106M114 279h116" stroke="#b67d45" />
        </>
      ),
    },
    {
      word: 'το βιβλίο',
      box: [120, 252, 48, 32],
      hits: [[116, 246, 54, 40]],
      art: (
        <>
          <path d="M126 254h38l4 26h-50z" fill="#3f7fb5" {...line} />
          <path d="M144 256q-8-5-17-2l-4 22q12-3 21 2zM144 256q8-5 17-2l3 22q-11-3-20 2z" fill="#fff" {...line} />
          <path d="M129 260q6-1 11 1M128 265q6-1 12 1M127 270q7-1 13 1M148 261q5-2 10-1M148 266q6-2 11-1M148 271q6-2 12-1" fill="none" stroke="#9aa7b0" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το κινητό',
      box: [191, 251, 22, 36],
      hits: [[186, 244, 40, 44]],
      accept: ['το τηλέφωνο', 'το κινητό τηλέφωνο', 'το σμάρτφον'],
      art: (
        <g transform="rotate(7 202 269)">
          <rect x="193" y="252" width="18" height="34" rx="3.5" fill="#2f3a42" {...line} />
          <rect x="195.5" y="256" width="13" height="25" rx="1" fill="#eaf6fb" />
          <path d="M197 258h4v4h-4zM203 264h4v4h-4z" fill="#4cc38a" />
          <path d="M203 258h4v4h-4zM197 270h4v4h-4z" fill="#f28a2e" />
          <path d="M197 264h4v4h-4zM203 270h4v4h-4z" fill="#3f7fb5" />
          <path d="M199 278h6" stroke="#54606a" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M200 254h4" stroke="#93a0b0" strokeLinecap="round" />
        </g>
      ),
    },
    {
      word: 'η πολυθρόνα',
      box: [266, 230, 90, 116],
      hits: [[258, 225, 102, 124]],
      art: (
        <>
          <path d="M280 336v8M342 336v8" {...line} strokeWidth="6" />
          <path d="M279 304v-54q0-19 19-19h26q19 0 19 19v54z" fill={CHAIR} {...line} />
          <rect x="283" y="295" width="56" height="21" rx="6" fill="#f0ba5e" {...line} />
          <path d="M283 314h56v21h-56z" fill={CHAIR_DARK} {...line} />
          <path d="M267 292q0-12 10-12t10 12v44h-20zM335 292q0-12 10-12t10 12v44h-20z" fill={CHAIR} {...line} />
        </>
      ),
    },
    {
      word: 'η κουβέρτα',
      box: [287, 226, 48, 60],
      hits: [[283, 222, 56, 66]],
      accept: ['το ριχτάρι', 'το κουβερτάκι'],
      needsRoom: true,
      art: (
        <>
          <path d="M291 229q20-4 40 0l3 48q-23 5-46 0z" fill="#8f6bb3" {...line} />
          <path d="M290 241q21-3 42 0M289 253q22-3 44 0M288 265q23-3 46 0" fill="none" stroke="#f3e3c8" strokeWidth="2.5" />
          <path d="M301 228l-2 50M321 228l2 50" fill="none" stroke="#f3e3c8" strokeWidth="2.5" />
          <path d="M290 279v5M297 280v5M304 281v5M311 281v5M318 281v5M325 280v5M332 279v5" stroke="#8f6bb3" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'ο σκύλος',
      box: [144, 324, 84, 54],
      hits: [[138, 342, 94, 42], [180, 322, 52, 34]],
      accept: ['το σκυλί', 'το σκυλάκι'],
      art: (
        <>
          <path d="M152 362q-9-4-6-15" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M152 362q-9-4-6-15" fill="none" stroke="#b9764a" strokeWidth="5" strokeLinecap="round" />
          <path d="M150 374q-4-26 20-28 16-1 30 4l8 24z" fill="#b9764a" {...line} />
          <path d="M156 376q-3-15 10-15t12 15zM192 376v-9h24q7 0 7 9z" fill="#c98a5f" {...line} />
          <path d="M190 344q0-16 15-16 11 0 13 9l7 2q3 1 2 5-2 8-12 8h-12q-13 0-13-8z" fill="#c98a5f" {...line} />
          <path d="M197 328q-13 0-13 15 0 9 6 9 7 0 9-12z" fill="#7a4a2b" {...line} />
          <circle cx="208" cy="337" r="1.9" fill={INK} />
          <ellipse cx="225" cy="340" rx="2.6" ry="2.2" fill={INK} />
          <path d="M215 346q5 1 8-2" fill="none" {...thin} />
          <path d="M192 353q8 4 18 0" fill="none" stroke="#d9573f" strokeWidth="4" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η γάτα',
      box: [12, 325, 52, 66],
      hits: [[4, 320, 64, 76]],
      accept: ['ο γάτος', 'το γατί', 'το γατάκι'],
      art: (
        <>
          <path d="M50 384q14 0 11-13-2-7-7-4" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M50 384q14 0 11-13-2-7-7-4" fill="none" stroke="#8a939b" strokeWidth="5" strokeLinecap="round" />
          <path d="M18 389q-2-34 18-34t18 34z" fill="#a4adb5" {...line} />
          <path d="M28 389q-1-20 8-20t8 20z" fill="#eef1f2" />
          <path d="M31 389v-9M41 389v-9M18 389h36" fill="none" {...line} />
          <path d="M20 342l1-16 10 7h10l10-7 1 16q0 15-16 15t-16-15z" fill="#a4adb5" {...line} />
          <path d="M24 331l1 6 4-3zM48 331l-1 6-4-3z" fill="#eeb0b0" />
          <path d="M36 334v5M31 334l1 4M41 334l-1 4" {...thin} stroke="#6b757d" />
          <circle cx="29.5" cy="343" r="2" fill={INK} />
          <circle cx="42.5" cy="343" r="2" fill={INK} />
          <path d="M34 347h4l-2 2.5z" fill="#d9573f" />
          <path d="M36 349.5q-2 3-5 1.5M36 349.5q2 3 5 1.5M24 347l-9-2M24 350l-9 1M48 347l9-2M48 350l9 1" fill="none" {...thin} strokeWidth=".9" />
        </>
      ),
    },
    {
      word: 'η μπάλα',
      box: [301, 353, 40, 41],
      hits: [[292, 350, 58, 50]],
      accept: ['το τόπι', 'η μπάλα ποδοσφαίρου'],
      art: (
        <>
          <circle cx="321" cy="373.5" r="19" fill="#fff" {...line} />
          <path d="M321 365l8 6-3 9.5h-10l-3-9.5z" fill={INK} />
          <path d="M314 356q7-3 14 0l-7 5zM338 366q3 6 1 13l-6-5zM304 366q-3 6-1 13l6-5zM310 389q4 3 8 3.2l-1-6zM332 389q-4 3-8 3.2l1-6z" fill={INK} />
          <path d="M321 365v-4M329 371l4-1M326 380.5l3 5M316 380.5l-3 5M313 371l-4-1" {...thin} />
        </>
      ),
    },
  ],
}
