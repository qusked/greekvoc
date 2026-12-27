import type { Scene } from '../lib/scenes'
import { INK, line, thin, WOOD } from './pen'

/** Drawn for this app. Objects are listed from back to front. */

const TYRE = '#3a3f45'
const HUB = '#dfe6ea'
const GLASS = '#bfe3f2'
const MARBLE = '#f1efe8'
const MARBLE_DARK = '#cfccc0'

const backdrop = (
  <>
    <rect y="180" width="360" height="20" fill="#dccfb8" />
    <rect y="198" width="360" height="106" fill="#8d959b" />
    <path d="M0 198h360" {...thin} />
    <path d="M200 250h160M0 250h128" stroke="#fff" strokeWidth="2.5" strokeDasharray="14 10" />
    <rect y="302" width="360" height="98" fill="#e6d8c0" />
    <path d="M0 336h360M0 368h360M40 308v28M130 308v28M220 308v28M310 308v28M85 336v32M175 336v32M265 336v32M40 368v32M130 368v32M220 368v32M310 368v32" stroke="#d3c3a6" fill="none" />
    <rect y="301" width="360" height="6" fill="#f4ecdc" {...thin} />
  </>
)

export const street: Scene = {
  id: 'street',
  title: 'Στον δρόμο',
  about: 'на улице',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'το αυτοκίνητο', 'το δέντρο', 'η στάση', 'το ποδήλατο', 'η εκκλησία',
    'το φανάρι', 'το λεωφορείο', 'το φαρμακείο', 'το ταξί', 'το περίπτερο',
    'ο ουρανός', 'η τράπεζα', 'το παγκάκι', 'η μηχανή', 'το μπαλκόνι',
    'ο κάδος', 'η διάβαση', 'το άγαλμα', 'το φορτηγό', 'η πολυκατοικία',
  ],
  objects: [
    {
      word: 'ο ουρανός',
      box: [0, 0, 360, 100],
      frames: [[222, 8, 130, 70]],
      hits: [[0, 0, 360, 180]],
      needsRoom: true,
      art: <rect width="360" height="181" fill="#aedcf2" />,
    },
    {
      word: 'η πολυκατοικία',
      accept: ['το κτίριο', 'το κτήριο'],
      box: [3, 15, 98, 171],
      hits: [[0, 10, 98, 178]],
      phrase: 1,
      art: (
        <>
          <rect x="6" y="24" width="88" height="161" fill="#f0c9a0" {...line} />
          <rect x="4" y="16" width="92" height="9" rx="1.5" fill="#fff3df" {...line} />
          <path d="M6 66h88M6 104h88M6 142h88" {...thin} stroke="#c99a6c" />
          <path d="M14 34h22v24H14zM14 72h22v24H14zM14 110h22v24H14zM56 34h28v24H56zM56 72h28v24H56zM56 110h28v24H56z" fill={GLASS} {...line} />
          <path d="M25 34v24M25 72v24M25 110v24M70 34v24M70 72v24M70 110v24" {...thin} />
          <path d="M11 60h28M11 98h28M11 136h28M53 60h34M53 98h34M53 136h34" {...line} stroke="#fff3df" strokeWidth="3" />
          <rect x="38" y="150" width="26" height="35" fill="#8a5a34" {...line} />
          <path d="M51 150v35" {...thin} />
          <path d="M42 155h5v18h-5zM55 155h5v18h-5z" fill={GLASS} {...thin} strokeWidth=".8" />
          <path d="M34 148h34" {...line} strokeWidth="4" />
          <path d="M12 154h16v16H12zM74 154h14v16H74z" fill={GLASS} {...thin} />
        </>
      ),
    },
    {
      word: 'το μπαλκόνι',
      box: [45, 28, 56, 114],
      frames: [[45, 66, 56, 37]],
      hits: [[43, 26, 59, 118]],
      needsRoom: true,
      art: (
        <>
          {[28, 66, 104].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <rect x="56" y="4" width="28" height="31" fill="#7fb0c4" {...thin} />
              <path d="M70 4v31" {...thin} />
              <path d="M50 1h40l5 9H45z" fill="#4f9a94" {...line} />
              <rect x="47" y="19" width="52" height="15" fill="#fff" fillOpacity=".55" />
              <path d="M47 19v15M53.5 19v15M60 19v15M66.5 19v15M73 19v15M79.5 19v15M86 19v15M92.5 19v15M99 19v15" {...thin} />
              <path d="M46 19h54" {...line} strokeWidth="2.4" />
              <rect x="45" y="33" width="56" height="4.5" fill="#fff3df" {...thin} />
            </g>
          ))}
        </>
      ),
    },
    {
      word: 'η εκκλησία',
      box: [144, 36, 68, 149],
      hits: [[142, 112, 72, 74], [152, 102, 56, 84], [161, 32, 38, 80]],
      accept: ['ο ναός', 'το εκκλησάκι'],
      phrase: 1,
      art: (
        <>
          <path d="M180 53V38M174.5 43h11" {...line} strokeWidth="2.6" />
          <path d="M162 76q0-22 18-22t18 22z" fill="#3f7fb5" {...line} />
          <path d="M168 71q1-10 8-13" fill="none" stroke="#8fc0e4" strokeWidth="3" strokeLinecap="round" />
          <rect x="164" y="76" width="32" height="22" fill="#fff" {...line} />
          <path d="M169 96V86q0-4 3-4t3 4v10zM177 96V86q0-4 3-4t3 4v10zM185 96V86q0-4 3-4t3 4v10z" fill="#54606a" />
          <path d="M150 184v-68l30-20 31 20v68z" fill="#fff" {...line} />
          <path d="M147 117l33-22 33 22" fill="none" {...line} stroke="#3f7fb5" strokeWidth="4" />
          <circle cx="180" cy="121" r="6.5" fill={GLASS} {...line} />
          <path d="M180 114.5v13M173.5 121h13" {...thin} />
          <path d="M169 184v-29q0-13 11-13t11 13v29z" fill="#8a5a34" {...line} />
          <path d="M180 143v41" {...thin} />
          <path d="M156 164v-12q0-5 4-5t4 5v12zM197 164v-12q0-5 4-5t4 5v12z" fill={GLASS} {...thin} />
        </>
      ),
    },
    {
      word: 'η τράπεζα',
      box: [217, 88, 72, 98],
      hits: [[215, 104, 76, 82], [232, 86, 42, 40]],
      art: (
        <>
          <rect x="223" y="124" width="60" height="54" fill="#c9b48c" {...line} />
          <path d="M246 178v-34h14v34z" fill="#54606a" {...thin} />
          <path d="M226 126h8v50h-8zM238 126h7v50h-7zM261 126h7v50h-7zM272 126h8v50h-8z" fill="#fff6e4" {...thin} />
          <path d="M220 177h66v4h-66zM218 181h70v4h-70z" fill="#f0e2c4" {...thin} />
          <path d="M218 110l35-21 35 21z" fill="#f0e2c4" {...line} />
          <circle cx="253" cy="101" r="7" fill="#f2c14b" {...thin} />
          <path d="M256 98q-5-2.5-5.5 3t5.5 3M248.5 100h5M248.5 102.2h5" fill="none" {...thin} />
          <rect x="219" y="110" width="68" height="15" fill="#2f5f8a" {...line} />
          <text x="253" y="121.4" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="Arial, Helvetica, sans-serif" fill="#fff" textLength="42">€ $ £</text>
        </>
      ),
    },
    {
      word: 'το φαρμακείο',
      box: [295, 98, 63, 88],
      hits: [[292, 94, 68, 92]],
      art: (
        <>
          <rect x="298" y="104" width="57" height="81" fill="#f7f3ea" {...line} />
          <rect x="296" y="99" width="61" height="7" rx="1.5" fill="#2f9e5b" {...line} />
          <path d="M322 110h10v8h8v10h-8v8h-10v-8h-8v-10h8z" fill="#2fb463" {...line} />
          <path d="M325 113h4v8h8v4h-8v8h-4v-8h-8v-4h8z" fill="#8fe3ab" />
          <rect x="302" y="150" width="28" height="26" fill={GLASS} {...line} />
          <path d="M302 164h28" {...thin} />
          <path d="M306 157h5v7h-5zM319 158h7v6h-7zM306 169h7v7h-7zM321 168h5v8h-5z" fill="#fff" {...thin} strokeWidth=".7" />
          <path d="M313.5 156h4v8h-4zM315 169h4v7h-4z" fill="#e98d3a" {...thin} strokeWidth=".7" />
          <rect x="335" y="150" width="16" height="35" fill={GLASS} {...line} />
          <path d="M339 166v7" {...line} />
          <path d="M299 141h55l3 10h-61z" fill="#2f9e5b" {...line} />
          <path d="M309 142h9l-1 8h-10zM327 142h9l1 8h-10zM345 142h7l2 8h-8z" fill="#fff" />
        </>
      ),
    },
    {
      word: 'το δέντρο',
      box: [101, 92, 42, 97],
      hits: [[101, 88, 43, 102]],
      accept: ['το δένδρο'],
      art: (
        <>
          <path d="M118 188q2-20 0-46h7q-2 26 1 46z" fill="#8a5a34" {...line} />
          <path d="M112 151q-10-1-10-11 0-6 4-9-4-10 5-16-1-12 8-19 4-4 8 0 9 7 8 18 9 7 5 17 4 4 3 9-2 11-13 11-9 6-18 0z" fill="#5fae62" {...line} />
          <path d="M112 118q0-8 6-13M108 139q0-5 4-7M124 126q5 0 7-5M122 143q6 1 9-4" fill="none" stroke="#8fd08c" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η διάβαση',
      box: [134, 203, 62, 97],
      hits: [[131, 198, 68, 104]],
      accept: ['η διάβαση πεζών'],
      needsRoom: true,
      art: <path d="M134 204h62v9h-62zM134 221h62v9h-62zM134 238h62v9h-62zM134 255h62v9h-62zM134 272h62v9h-62zM134 289h62v9h-62z" fill="#fff" />,
    },
    {
      word: 'το λεωφορείο',
      box: [3, 189, 123, 58],
      hits: [[0, 188, 129, 60]],
      accept: ['το αστικό', 'το αστικό λεωφορείο'],
      art: (
        <>
          <path d="M11 190h108q6 0 6 6v42H4v-34q0-14 7-14z" fill="#3f7fb5" {...line} />
          <path d="M4 226h121v12H4z" fill="#f4f7f8" {...line} />
          <path d="M6 199q1-4 5-4h9v23H5z" fill={GLASS} {...line} />
          <path d="M26 196h17v41H26z" fill={GLASS} {...line} />
          <path d="M34.5 196v41" {...line} />
          <path d="M49 196h16v18H49zM68 196h16v18H68zM87 196h16v18H87zM106 196h13v18h-13z" fill={GLASS} {...line} />
          <path d="M53 210l6-10M72 210l6-10M91 210l6-10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M5 230h5" stroke="#f2c14b" strokeWidth="4" strokeLinecap="round" />
          <circle cx="56" cy="238" r="8" fill={TYRE} {...line} />
          <circle cx="56" cy="238" r="3.2" fill={HUB} />
          <circle cx="104" cy="238" r="8" fill={TYRE} {...line} />
          <circle cx="104" cy="238" r="3.2" fill={HUB} />
        </>
      ),
    },
    {
      word: 'το φορτηγό',
      box: [205, 190, 106, 57],
      hits: [[202, 187, 112, 61]],
      art: (
        <>
          <path d="M210 232h98v6h-98z" fill="#54606a" {...line} />
          <rect x="238" y="191" width="72" height="42" rx="2" fill="#fff3df" {...line} />
          <path d="M250 192v40M262 192v40M274 192v40M286 192v40M298 192v40" stroke="#dcc9a6" />
          <path d="M206 238v-18q0-3 3-4l6-14q1-3 4-3h15v39z" fill="#5fae62" {...line} />
          <path d="M213 216l5-12h10v12z" fill={GLASS} {...line} />
          <path d="M224 222h5" {...line} strokeWidth="2.2" />
          <path d="M207 227h4" stroke="#f2c14b" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="222" cy="238" r="8" fill={TYRE} {...line} />
          <circle cx="222" cy="238" r="3.2" fill={HUB} />
          <circle cx="277" cy="238" r="8" fill={TYRE} {...line} />
          <circle cx="277" cy="238" r="3.2" fill={HUB} />
          <circle cx="296" cy="238" r="8" fill={TYRE} {...line} />
          <circle cx="296" cy="238" r="3.2" fill={HUB} />
        </>
      ),
    },
    {
      word: 'το ταξί',
      box: [3, 250, 90, 50],
      hits: [[0, 249, 96, 53]],
      phrase: 1,
      art: (
        <>
          <path d="M4 291v-13q0-5 6-6l10-1 10-10q2-2 6-2h20q4 0 7 3l10 10 12 2q7 1 7 7v10z" fill="#f7c62f" {...line} />
          <path d="M26 272l7-7q1-1 3-1h8v8zM48 264h7q2 0 4 2l7 6H48z" fill={GLASS} {...line} />
          <path d="M46 273v17M27 274v14M67 274v14" {...thin} />
          <path d="M51 278h5M31 278h5" {...line} strokeWidth="2.2" />
          <path d="M88 279h3" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <path d="M6 279h2" stroke="#d9573f" strokeWidth="5" strokeLinecap="round" />
          <rect x="31" y="250.5" width="30" height="9.5" rx="2" fill="#fff" {...thin} />
          <path d="M33 252.3h4.3v3h-4.3zM37.3 255.3h4.3v3h-4.3zM41.6 252.3h4.3v3h-4.3zM45.9 255.3h4.3v3h-4.3zM50.3 252.3h4.3v3h-4.3zM54.6 255.3h4.3v3h-4.3z" fill={INK} />
          <path d="M31 282.5h3v3h-3zM34 285.5h3v3h-3zM37 282.5h3v3h-3zM40 285.5h3v3h-3zM43 282.5h3v3h-3zM46 285.5h3v3h-3zM49 282.5h3v3h-3zM52 285.5h3v3h-3zM55 282.5h3v3h-3zM58 285.5h3v3h-3z" fill={INK} />
          <circle cx="21" cy="291" r="8" fill={TYRE} {...line} />
          <circle cx="21" cy="291" r="3.5" fill={HUB} />
          <circle cx="73" cy="291" r="8" fill={TYRE} {...line} />
          <circle cx="73" cy="291" r="3.5" fill={HUB} />
        </>
      ),
    },
    {
      word: 'το αυτοκίνητο',
      box: [204, 255, 84, 45],
      hits: [[200, 250, 91, 52]],
      accept: ['το αμάξι'],
      art: (
        <>
          <path d="M205 291v-17q0-3 2-6l5-9q2-3 6-3h28q4 0 7 3l12 13 15 3q7 2 7 8v8z" fill="#d9573f" {...line} />
          <path d="M212 271l5-9q1-1 3-1h12v10zM237 261h8q2 0 4 2l8 8h-20z" fill={GLASS} {...line} />
          <path d="M234.5 272v18M259 273v13" {...thin} />
          <path d="M240 277h5" {...line} strokeWidth="2.2" />
          <path d="M282 280h3" stroke="#ffe27a" strokeWidth="5" strokeLinecap="round" />
          <path d="M207 277h1" stroke="#ffd0c4" strokeWidth="5" strokeLinecap="round" />
          <circle cx="221" cy="291" r="8" fill={TYRE} {...line} />
          <circle cx="221" cy="291" r="3.5" fill={HUB} />
          <circle cx="269" cy="291" r="8" fill={TYRE} {...line} />
          <circle cx="269" cy="291" r="3.5" fill={HUB} />
        </>
      ),
    },
    {
      word: 'η μηχανή',
      box: [295, 255, 62, 45],
      hits: [[292, 250, 68, 52]],
      ru: 'мотоцикл',
      accept: ['η μοτοσικλέτα', 'η μοτοσυκλέτα', 'το μηχανάκι'],
      art: (
        <>
          <circle cx="306" cy="289" r="10" fill={TYRE} {...line} />
          <circle cx="306" cy="289" r="5" fill={HUB} {...thin} />
          <circle cx="346" cy="289" r="10" fill={TYRE} {...line} />
          <circle cx="346" cy="289" r="5" fill={HUB} {...thin} />
          <path d="M346 289l-10-27" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M346 289l-10-27" stroke={HUB} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M306 289l14-7" {...line} strokeWidth="4" />
          <path d="M316 279h18l-3 14h-13z" fill="#93a0a8" {...line} />
          <path d="M318 284h14M318 288h13" {...thin} />
          <path d="M320 295h-22" {...line} strokeWidth="5" />
          <path d="M320 295h-22" stroke={HUB} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M316 270q3-8 13-7 8 1 9 6l-4 10h-16z" fill="#e98d3a" {...line} />
          <path d="M296 270q1-4 6-3 9 3 17 3l1 8h-14q-9-2-10-8z" fill="#54606a" {...line} />
          <path d="M337 262l-3-5h-6" fill="none" {...line} strokeWidth="3" />
          <circle cx="342" cy="266" r="4" fill="#ffe27a" {...line} />
        </>
      ),
    },
    {
      word: 'το φανάρι',
      example: ['Σταμάτα, το *φανάρι* είναι κόκκινο!', 'Стой, на светофоре красный!'],
      box: [99, 248, 26, 91],
      hits: [[96, 247, 34, 94]],
      accept: ['ο σηματοδότης'],
      art: (
        <>
          <path d="M112 298v36" {...line} strokeWidth="6" />
          <path d="M112 298v36" stroke="#8b99a3" strokeWidth="3" />
          <path d="M104 338q0-5 8-5t8 5z" fill="#54606a" {...line} />
          <rect x="102" y="249" width="20" height="50" rx="5" fill="#3a3f45" {...line} />
          <circle cx="112" cy="259" r="6" fill="#f04a37" {...thin} />
          <circle cx="112" cy="274" r="6" fill="#7d6a35" {...thin} />
          <circle cx="112" cy="289" r="6" fill="#33603f" {...thin} />
          <path d="M108.5 257.5q1-2.5 3.5-2.5" fill="none" stroke="#ffc2b8" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το περίπτερο',
      box: [2, 305, 88, 90],
      hits: [[0, 303, 92, 94]],
      accept: ['το κιόσκι'],
      art: (
        <>
          <rect x="12" y="324" width="68" height="69" fill="#f2c98d" {...line} />
          <rect x="29" y="330" width="34" height="27" fill="#6b4a35" {...line} />
          <path d="M32 338h28M32 347h11M50 347h10" stroke="#a5795a" strokeWidth="1.5" />
          <path d="M33 332h5v6h-5zM40 332h5v6h-5zM47 332h5v6h-5zM54 332h5v6h-5z" fill="#f2c14b" />
          <path d="M34 341h5v6h-5zM53 341h5v6h-5z" fill="#5fae62" />
          <path d="M24 357h44v5H24z" fill={WOOD} {...line} />
          <path d="M29 352h8v5h-8zM39 350h6v7h-6zM55 351h7v6h-7z" fill="#e98d93" {...thin} strokeWidth=".8" />
          <path d="M14 333h11v14H14zM14 350h11v14H14zM14 367h11v14H14zM28 366h11v14H28zM41 366h11v14H41z" fill="#fff" {...thin} />
          <path d="M16 336h7v5h-7zM30 369h7v5h-7z" fill="#3f7fb5" />
          <path d="M16 353h7v5h-7zM43 369h7v5h-7z" fill="#d9573f" />
          <path d="M16 370h7v5h-7z" fill="#5fae62" />
          <path d="M16 344h7M16 361h7M16 378h7M30 377h7M43 377h7" stroke="#9aa7b0" />
          <rect x="59" y="348" width="24" height="46" rx="2" fill="#dcebf2" {...line} />
          <rect x="62" y="352" width="18" height="36" fill="#8fd0ef" {...thin} />
          <path d="M62 364h18M62 376h18" {...thin} />
          <path d="M65 363v-7M70 363v-7M75 363v-7M65 375v-7M70 375v-7M75 375v-7M65 387v-7M70 387v-7M75 387v-7" stroke="#fff" strokeWidth="3.2" />
          <path d="M70 363v-7M65 375v-7M75 387v-7" stroke="#e98d3a" strokeWidth="3.2" />
          <path d="M14 306h64l11 16H3z" fill="#d9573f" {...line} />
          <path d="M27 307h12l-2 14H22zM52 307h12l6 14H55z" fill="#fff3df" />
          <path d="M3 322h86v5H3z" fill="#fff3df" {...line} />
        </>
      ),
    },
    {
      word: 'ο κάδος',
      box: [99, 345, 36, 51],
      hits: [[94, 342, 45, 56]],
      accept: ['ο κάδος ανακύκλωσης', 'ο κάδος της ανακύκλωσης', 'ο μπλε κάδος', 'ο κάδος σκουπιδιών', 'ο κάδος των σκουπιδιών', 'ο κάδος απορριμμάτων', 'ο κάδος των απορριμμάτων', 'ο σκουπιδοτενεκές', 'ο σκουπιδοντενεκές'],
      ru: 'мусорный контейнер',
      art: (
        <>
          <path d="M102 354h30l-3 37h-24z" fill="#3f7fb5" {...line} />
          <path d="M109 384v-20M125 384v-20" {...thin} stroke="#2c5f8c" />
          <path d="M117 365l6 10h-12z" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" strokeDasharray="8.5 2.8" />
          <path d="M100 354q1-7 7-7h20q6 0 7 7z" fill="#5d9bd0" {...line} />
          <path d="M111 347v-1h12v1" fill="none" {...line} strokeWidth="2.4" />
          <circle cx="107" cy="391" r="4" fill={TYRE} {...line} />
          <circle cx="127" cy="391" r="4" fill={TYRE} {...line} />
        </>
      ),
    },
    {
      word: 'το παγκάκι',
      box: [139, 311, 74, 34],
      hits: [[134, 308, 84, 38]],
      art: (
        <>
          <path d="M149 314v29M203 314v29M144 332v12M208 332v12" {...line} strokeWidth="3.6" />
          <path d="M142 312h68v5h-68zM142 320h68v5h-68z" fill={WOOD} {...line} />
          <path d="M140 330h72v5h-72z" fill="#dba56b" {...line} />
        </>
      ),
    },
    {
      word: 'το ποδήλατο',
      box: [149, 348, 80, 47],
      hits: [[144, 346, 88, 52]],
      art: (
        <>
          <circle cx="165" cy="379" r="14.5" fill="none" {...line} strokeWidth="2.8" />
          <circle cx="213" cy="379" r="14.5" fill="none" {...line} strokeWidth="2.8" />
          <path d="M165 366v26M152 379h26M156 370l18 18M174 370l-18 18M213 366v26M200 379h26M204 370l18 18M222 370l-18 18" stroke="#93a0a8" strokeWidth=".8" />
          <path d="M165 379l13-18h26l-18 19zM186 380l-10-25M213 379l-10-26" fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M165 379l13-18h26l-18 19zM186 380l-10-25M213 379l-10-26" fill="none" stroke="#2fa38f" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M169 354h14" {...line} strokeWidth="5" />
          <path d="M203 353l-1-3h8q4 0 4 4" fill="none" {...line} strokeWidth="2.6" />
          <circle cx="186" cy="380" r="4" fill="#f2c14b" {...line} />
          <path d="M186 380l4 8M187 389h6" {...line} strokeWidth="2.2" />
        </>
      ),
    },
    {
      word: 'το άγαλμα',
      box: [238, 306, 42, 90],
      hits: [[236, 304, 46, 94]],
      phrase: 1,
      accept: ['ο ανδριάντας'],
      art: (
        <>
          <path d="M243 367h32v24h-32z" fill={MARBLE_DARK} {...line} />
          <path d="M240 361h38v6h-38zM239 389h40v6h-40z" fill={MARBLE} {...line} />
          <path d="M249 373h20v11h-20z" fill="none" {...thin} />
          <path d="M269 324l5-6-1-10" fill="none" stroke={INK} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M268 325l6-7-1-10" fill="none" stroke={MARBLE} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M251 361l1-20-3-13q0-5 6-5h9q6 0 6 5l-3 13 3 20z" fill={MARBLE} {...line} />
          <path d="M250 326q-5 6-3 13l6 3" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M250 326q-5 6-3 13l6 3" fill="none" stroke={MARBLE} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M267 325q-5 9-14 14M267 332q-5 7-12 10M257 345l-1 15M262 342v18M266 341l1 18" fill="none" {...thin} stroke="#a5a294" />
          <path d="M257 318h5v6h-5z" fill={MARBLE} {...thin} />
          <ellipse cx="259.5" cy="314" rx="5" ry="6" fill={MARBLE} {...line} />
          <path d="M254 313q0-7 5.5-7t5.5 7q-3-3-5.5-3t-5.5 3z" fill={MARBLE_DARK} {...thin} />
        </>
      ),
    },
    {
      word: 'η στάση',
      box: [287, 305, 70, 91],
      hits: [[284, 304, 76, 94]],
      accept: ['η στάση λεωφορείου', 'η στάση του λεωφορείου', 'η στάση λεωφορείων'],
      art: (
        <>
          <path d="M296 326h54v58h-54z" fill="#cfe9f2" fillOpacity=".85" {...thin} />
          <path d="M323 326v58" {...thin} />
          <path d="M303 352l12-18M305 362l13-19" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <rect x="329" y="336" width="16" height="24" fill="#fff" {...thin} />
          <path d="M332 341h10M332 345.5h10M332 350h10M332 354.5h6" stroke="#9aa7b0" strokeWidth="1.3" />
          <path d="M296 326v68M350 326v68" {...line} strokeWidth="5" />
          <path d="M296 326v68M350 326v68" stroke="#8b99a3" strokeWidth="2.2" />
          <path d="M291 395h10M345 395h10" {...line} strokeWidth="2.4" />
          <rect x="288" y="306" width="68" height="20" rx="3" fill="#2f6fa8" {...line} />
          <rect x="292" y="309.5" width="14" height="13" rx="2" fill="#fff" />
          <path d="M294.5 311.5h9v8h-9z" fill="#2f6fa8" />
          <path d="M295.8 312.8h6.4v3.2h-6.4z" fill="#fff" />
          <path d="M296 320.5h1.5M300.5 320.5h1.5" stroke="#2f6fa8" strokeWidth="2" />
          <text x="331" y="320" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="Arial, Helvetica, sans-serif" fill="#fff" textLength="42">040 224</text>
        </>
      ),
    },
  ],
}
