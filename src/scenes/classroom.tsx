import type { Scene } from '../lib/scenes'
import { INK, line, thin, WOOD } from './pen'

/** Drawn for this app. Objects are listed from back to front. */

const CHAIR = '#f0ba5e'
const BAG = '#d9573f'
const BAG_DARK = '#b8434a'

const backdrop = (
  <>
    <rect width="360" height="190" fill="#f8ead2" />
    <rect y="128" width="360" height="60" fill="#cfe0d3" />
    <path d="M0 128h360" stroke="#a9c2b0" strokeWidth="3" />
    <rect y="184" width="360" height="216" fill="#dfbd92" />
    <path d="M0 204h360M0 236h360M0 290h360M40 190v14M140 190v14M240 190v14M340 190v14" stroke="#c9a578" fill="none" />
    <rect y="181" width="360" height="7" fill="#fff" {...thin} />
  </>
)

export const classroom: Scene = {
  id: 'classroom',
  title: 'Στην τάξη',
  about: 'в классе',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'ο πίνακας', 'το βιβλίο', 'η καρέκλα', 'το μολύβι', 'το παράθυρο',
    'το τετράδιο', 'η πόρτα', 'η σάκα', 'ο υπολογιστής', 'το ρολόι',
    'το στιλό', 'το φυτό', 'η γόμα', 'ο χάρτης', 'ο μαρκαδόρος',
    'το θρανίο', 'ο κάδος', 'ο χάρακας', 'η κασετίνα',
  ],
  objects: [
    {
      word: 'η πόρτα',
      box: [4, 45, 56, 145],
      hits: [[0, 44, 63, 150]],
      art: (
        <>
          <path d="M5 189V46h54v143z" fill="#fff" {...line} />
          <rect x="11" y="52" width="42" height="137" fill="#5f9d8c" {...line} />
          <rect x="18" y="60" width="28" height="42" rx="2" fill="#bfe0ee" {...thin} />
          <path d="M23 80l12-14M28 90l14-17" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <rect x="18" y="132" width="28" height="46" rx="2" fill="#4f8a7a" {...thin} />
          <path d="M41 118h8" {...line} stroke="#f2c14b" strokeWidth="5" />
          <circle cx="48" cy="118" r="3.2" fill="#f2c14b" {...thin} />
        </>
      ),
    },
    {
      word: 'το ρολόι',
      box: [14, 4, 36, 36],
      hits: [[4, 0, 58, 44]],
      accept: ['το ρολόι τοίχου'],
      phrase: 1,
      art: (
        <>
          <circle cx="32" cy="22" r="17" fill="#d9573f" {...line} />
          <circle cx="32" cy="22" r="13" fill="#fff" {...thin} />
          <path d="M32 11.5v2M32 30.5v2M21.5 22h2M40.5 22h2" {...thin} />
          <path d="M32 22v8.5M32 22l-4.5-4.5" {...line} strokeWidth="2.2" />
          <circle cx="32" cy="22" r="1.8" fill="#d9573f" />
        </>
      ),
    },
    {
      word: 'ο πίνακας',
      box: [70, 9, 130, 93],
      hits: [[66, 4, 137, 101]],
      accept: ['ο μαυροπίνακας'],
      art: (
        <>
          <rect x="71" y="10" width="128" height="86" rx="2" fill={WOOD} {...line} />
          <rect x="78" y="17" width="114" height="72" fill="#3c6b55" {...thin} />
          <path d="M84 82l30-14M160 26l24-5" stroke="#4d7f68" strokeWidth="7" strokeLinecap="round" />
          <path d="M91 36q1-6 6-6 7 0 6 6-1 5-12 12h13M111 40h12M117 34v12M131 31h11l-6 7q7 0 7 5 0 6-6 6-5 0-7-3M151 37h11M151 43h11M181 30h-9l-1 8q10-2 10 5 0 6-6 6-4 0-6-3" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M92 62h50M92 72h34" stroke="#cfe0d3" strokeWidth="2" strokeLinecap="round" />
          <path d="M158 77l11-19 11 19z" fill="none" stroke="#f2c14b" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="86" y="94" width="98" height="7" rx="1.5" fill="#a96f3a" {...line} />
          <path d="M96 92.5h10M112 92.5h7" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M96 92.5h10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M112 92.5h7" stroke="#f2c14b" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'ο χάρτης',
      example: ['Βρες την Ελλάδα στον *χάρτη*!', 'Найди Грецию на карте!'],
      box: [206, 17, 86, 71],
      hits: [[204, 10, 89, 84]],
      accept: ['ο παγκόσμιος χάρτης', 'ο χάρτης του κόσμου'],
      art: (
        <>
          <rect x="210" y="22" width="78" height="60" fill="#8fd0ef" {...line} />
          <path d="M210 42h78M210 62h78M229.5 22v60M249 22v60M268.5 22v60" stroke="#bfe6f7" />
          <path d="M213 33l9-5 11 1 4 4-6 4-2 6-5 2 0 4 5 4-2 1-7-5-2-7z" fill="#5fae62" {...thin} strokeWidth=".8" />
          <path d="M229 54l8 2 4 5-5 6-3 10-3-1-1-10-3-6z" fill="#f2c14b" {...thin} strokeWidth=".8" />
          <path d="M236 27l7-1-3 7-3 0z" fill="#fff" {...thin} strokeWidth=".8" />
          <path d="M247 42l2-6 5-6 11-3 13 0 7 4-4 4-1 6-5 3-2 6-4-5-3 6-4-7-6-1-4-1z" fill="#e98d50" {...thin} strokeWidth=".8" />
          <path d="M247 47l9-2 6 4 3 5-5 4-2 9-4 2-3-10-6-3z" fill="#b98ad0" {...thin} strokeWidth=".8" />
          <path d="M271 65l6-3 6 5-3 6-9-1z" fill="#d9573f" {...thin} strokeWidth=".8" />
          <rect x="207" y="18" width="84" height="6" rx="3" fill="#a96f3a" {...line} />
          <rect x="207" y="80" width="84" height="6" rx="3" fill="#a96f3a" {...line} />
        </>
      ),
    },
    {
      word: 'το παράθυρο',
      box: [297, 11, 60, 99],
      hits: [[295, 6, 65, 108]],
      art: (
        <>
          <rect x="301" y="12" width="52" height="90" rx="2" fill="#fff" {...line} />
          <rect x="307" y="18" width="40" height="78" fill="#aedcf2" {...thin} />
          <path d="M307 96V80q10-12 20-4 10-10 20 1v19z" fill="#8cc08a" />
          <circle cx="337" cy="31" r="6" fill="#ffd95e" />
          <path d="M327 18v78M307 52h40" stroke="#fff" strokeWidth="6" />
          <path d="M324 18v31h-17M330 18v31h17M324 96V55h-17M330 96V55h17" fill="none" {...thin} />
          <path d="M330 68h4" {...line} strokeWidth="3" />
          <rect x="298" y="101" width="58" height="8" rx="2" fill="#fff" {...line} />
        </>
      ),
    },
    {
      word: 'η σάκα',
      box: [66, 118, 70, 95],
      hits: [[64, 112, 75, 103]],
      accept: ['η τσάντα', 'η σχολική τσάντα', 'η σχολική σάκα', 'το σακίδιο', 'το σακίδιο πλάτης'],
      art: (
        <>
          <path d="M91 134v-6q0-8 10-8t10 8v6" fill="none" stroke={INK} strokeWidth="6" />
          <path d="M91 134v-6q0-8 10-8t10 8v6" fill="none" stroke={BAG_DARK} strokeWidth="3" />
          <path d="M76 178h-4q-5 0-5 6v19q0 6 5 6h4zM126 178h4q5 0 5 6v19q0 6-5 6h-4z" fill={BAG_DARK} {...line} />
          <path d="M75 160q0-30 26-30t26 30v45q0 7-7 7H82q-7 0-7-7z" fill={BAG} {...line} />
          <path d="M75 160q0-30 26-30t26 30v10q-26 10-52 0z" fill="#e97a62" {...line} />
          <path d="M84 154q2-14 13-16" fill="none" stroke="#f6b09f" strokeWidth="3" strokeLinecap="round" />
          <rect x="82" y="184" width="38" height="22" rx="4" fill={BAG_DARK} {...line} />
          <path d="M86 190h30" {...thin} stroke="#f2c14b" strokeWidth="2" />
          <rect x="95" y="167" width="12" height="13" rx="2" fill="#f2c14b" {...line} />
          <path d="M101 171v4" {...thin} />
        </>
      ),
    },
    {
      word: 'η καρέκλα',
      box: [146, 109, 62, 106],
      hits: [[142, 107, 70, 110]],
      art: (
        <>
          <path d="M156 160v40M198 160v40" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M156 160v40M198 160v40" stroke="#8b99a3" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M157 112v52M197 112v52" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M157 112v52M197 112v52" stroke="#a9b7c0" strokeWidth="4" strokeLinecap="round" />
          <path d="M154 116q23-6 46 0v26q-23-5-46 0z" fill={CHAIR} {...line} />
          <path d="M160 121q12-3 24-2" fill="none" stroke="#fbe0a6" strokeWidth="3" strokeLinecap="round" />
          <path d="M150 178v33M204 178v33" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M150 178v33M204 178v33" stroke="#a9b7c0" strokeWidth="4" strokeLinecap="round" />
          <path d="M155 160h44l8 15h-60z" fill={CHAIR} {...line} />
          <path d="M147 175h60v6h-60z" fill="#c2842a" {...line} />
        </>
      ),
    },
    {
      word: 'ο κάδος',
      box: [223, 152, 48, 62],
      hits: [[218, 146, 58, 71]],
      accept: ['ο κάδος σκουπιδιών', 'ο κάδος των σκουπιδιών', 'ο κάδος απορριμμάτων', 'ο κάδος των απορριμμάτων', 'ο σκουπιδοτενεκές', 'ο σκουπιδοντενεκές', 'το καλάθι', 'το καλάθι των σκουπιδιών', 'το καλάθι απορριμμάτων', 'το καλάθι των αχρήστων'],
      ru: 'мусорное ведро',
      art: (
        <>
          <ellipse cx="247" cy="165" rx="23" ry="5" fill="#23507a" {...line} />
          <path d="M231 166q-3-9 6-11 7-4 11 2 9-3 13 9z" fill="#fff" {...line} />
          <path d="M237 160l5 3M248 157l-2 6M255 162l-4 2" {...thin} stroke="#9aa7b0" />
          <path d="M224 165q23 9 46 0l-6 44q0 4-5 4h-24q-5 0-5-4z" fill="#4a8cc4" {...line} />
          <path d="M234 175l3 32M247 177v31M260 175l-3 32" {...thin} stroke="#2f6796" strokeWidth="2" />
          <path d="M224 165q23 9 46 0l-1 5q-22 9-44 0z" fill="#86b8e0" {...line} />
        </>
      ),
    },
    {
      word: 'το φυτό',
      box: [294, 121, 58, 93],
      hits: [[284, 116, 74, 101]],
      accept: ['η γλάστρα'],
      art: (
        <>
          <path d="M323 184v-34M323 178q-12-4-16-18M323 176q12-4 16-18" fill="none" {...line} stroke="#3d7a45" strokeWidth="3" />
          <path d="M323 154q-12-15 0-31 12 16 0 31zM310 162q-16-5-14-24 16 5 14 24zM336 162q-2-19 14-24 2 19-14 24zM314 182q-14 3-19-10 14-4 19 10zM333 182q1-14 18-10-3 14-18 10z" fill="#5fae62" {...line} />
          <path d="M323 150v-19M307 157l-7-13M339 157l7-13" stroke="#3d7a45" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M307 188h32l-4 25h-24z" fill="#d9774f" {...line} />
          <rect x="304" y="183" width="38" height="8" rx="2" fill="#e58d66" {...line} />
        </>
      ),
    },
    {
      word: 'το θρανίο',
      box: [3, 222, 354, 178],
      hits: [[14, 219, 332, 85], [2, 300, 356, 100]],
      accept: ['το γραφείο', 'το τραπέζι'],
      needsRoom: true,
      art: (
        <>
          <path d="M22 380v20M338 380v20" stroke={INK} strokeWidth="15" />
          <path d="M22 380v20M338 380v20" stroke="#8b99a3" strokeWidth="12" />
          <path d="M30 380h300v13H30z" fill="#7a5230" {...line} />
          <path d="M22 223h316l18 147H4z" fill={WOOD} {...line} />
          <path d="M4 370h352v12H4z" fill="#a96f3a" {...line} />
          <path d="M17 262h326M12 304h336M8 340h344" stroke="#b67d45" fill="none" />
        </>
      ),
    },
    {
      word: 'ο υπολογιστής',
      box: [26, 226, 88, 64],
      hits: [[22, 222, 95, 71]],
      accept: ['το λάπτοπ', 'ο φορητός υπολογιστής', 'ο φορητός', 'το κομπιούτερ', 'ο ηλεκτρονικός υπολογιστής'],
      art: (
        <>
          <rect x="36" y="227" width="68" height="43" rx="4" fill="#54606a" {...line} />
          <rect x="41" y="232" width="58" height="33" fill="#8fd0ef" {...thin} />
          <rect x="47" y="237" width="34" height="22" rx="1.5" fill="#fff" {...thin} strokeWidth=".8" />
          <path d="M47 241h34" stroke="#e2703a" strokeWidth="4" />
          <path d="M51 248h24M51 253h16" stroke="#9aa7b0" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M87 238h6v6h-6z" fill="#f2c14b" />
          <path d="M87 249h6v6h-6z" fill="#4cc38a" />
          <path d="M36 270h68l9 14H27z" fill="#c3ced6" {...line} />
          <path d="M27 284h86v2q0 3-4 3H31q-4 0-4-3z" fill="#8b99a3" {...line} />
          <path d="M41 273.5h58M39.5 277h61" stroke="#54606a" strokeWidth="2.2" strokeDasharray="4 1.5" />
          <path d="M60 280.5h20" stroke="#8b99a3" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το τετράδιο',
      box: [122, 227, 50, 62],
      hits: [[118, 222, 58, 71]],
      accept: ['το σημειωματάριο', 'το μπλοκ'],
      art: (
        <>
          <path d="M129 231h42v57h-42z" fill="#fff" {...line} />
          <path d="M128 228h41v57h-41z" fill="#3f7fb5" {...line} />
          <path d="M136 229v55" stroke="#2f6796" strokeWidth="2" />
          <rect x="141" y="236" width="23" height="18" rx="1.5" fill="#fff" {...thin} />
          <path d="M145 242h15M145 248h11" stroke="#9aa7b0" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M124 234h8M124 241h8M124 248h8M124 255h8M124 262h8M124 269h8M124 276h8" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M124 234h8M124 241h8M124 248h8M124 255h8M124 262h8M124 269h8M124 276h8" stroke="#dfe7ea" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το βιβλίο',
      box: [183, 233, 78, 50],
      hits: [[179, 226, 85, 65]],
      art: (
        <>
          <path d="M190 238h64l6 43h-76z" fill="#8f6bb3" {...line} />
          <path d="M222 241q-14-8-29-3l-5 38q18-5 34 3zM222 241q14-8 29-3l5 38q-18-5-34 3z" fill="#fff" {...line} />
          <path d="M197 246q10-2 19 2M196 252q10-2 20 2M195 258q10-2 21 2M194 264q11-2 22 2M193 270q12-2 23 2M228 266q12-4 22-2M228 272q12-4 23-2" fill="none" stroke="#9aa7b0" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M229 247q9-4 18-3l2 14q-10-1-20 3z" fill="#f2c14b" {...thin} />
          <path d="M231 259l6-8 4 4 3-3 3 5q-8 0-16 2z" fill="#5fae62" />
        </>
      ),
    },
    {
      word: 'η κασετίνα',
      box: [270, 232, 68, 53],
      hits: [[266, 225, 76, 67]],
      art: (
        <>
          <path d="M280 254v-15l4-6 4 6v15z" fill="#4cc38a" {...thin} />
          <path d="M291 254v-14l4-6 4 6v14z" fill="#d9573f" {...thin} />
          <path d="M302 254v-15l4-6 4 6v15z" fill="#3f7fb5" {...thin} />
          <path d="M280 239l4-6 4 6zM291 240l4-6 4 6zM302 239l4-6 4 6z" fill="#f3d9a8" {...thin} />
          <path d="M271 256q0-7 8-7h50q8 0 8 7v21q0 7-8 7h-50q-8 0-8-7z" fill="#e98d93" {...line} />
          <path d="M276 250q18 9 38 4l16-2" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M276 250q18 9 38 4l16-2" fill="none" stroke="#f2c14b" strokeWidth="2.8" strokeDasharray="2 1.5" />
          <path d="M314 255l3 10" {...line} strokeWidth="4.5" />
          <path d="M314 255l3 10" stroke="#f2c14b" strokeWidth="2" strokeLinecap="round" />
          <path d="M279 272h50" stroke="#fff3df" strokeWidth="4" strokeDasharray="0 8" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η γόμα',
      box: [52, 297, 52, 27],
      hits: [[42, 293, 72, 35]],
      accept: ['η σβήστρα', 'το σβηστήρι', 'η γομολάστιχα'],
      art: (
        <>
          <path d="M62 298h40l-8 14H53z" fill="#f3a6ae" {...line} />
          <path d="M77 298h25l-8 14H68z" fill="#5d9bd0" {...line} />
          <path d="M53 312h41v11H55q-2 0-2-2z" fill="#e17f8b" {...line} />
          <path d="M68 312h26v11H68z" fill="#3f7fb5" {...line} />
          <path d="M94 312l8-14v11l-8 14z" fill="#2f6796" {...line} />
        </>
      ),
    },
    {
      word: 'ο χάρακας',
      box: [15, 334, 134, 27],
      hits: [[10, 328, 144, 38]],
      accept: ['η ρίγα'],
      art: (
        <>
          <path d="M16 335h132v25H16z" fill="#ffe08a" {...line} />
          <path d="M22 336v10M32 336v6M42 336v10M52 336v6M62 336v10M72 336v6M82 336v10M92 336v6M102 336v10M112 336v6M122 336v10M132 336v6M142 336v10" {...thin} strokeWidth="1.4" />
          <path d="M27 336v4M37 336v4M47 336v4M57 336v4M67 336v4M77 336v4M87 336v4M97 336v4M107 336v4M117 336v4M127 336v4M137 336v4" {...thin} strokeWidth=".8" />
          <circle cx="139" cy="353" r="2.8" fill={WOOD} {...thin} />
          <path d="M22 354h104" stroke="#f2c14b" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το μολύβι',
      box: [163, 295, 48, 68],
      hits: [[158, 294, 57, 73]],
      art: (
        <g transform="rotate(35 187 329)">
          <path d="M181 303v-9q0-4 6-4t6 4v9z" fill="#e98d93" {...line} />
          <path d="M181 299h12v7h-12z" fill="#c3ced6" {...line} />
          <path d="M181 306h12v46l-6 16-6-16z" fill="#f3d9a8" {...line} />
          <path d="M181 306h12v46l-3-2-3 2-3-2-3 2z" fill="#f2b92e" {...line} />
          <path d="M185 307v43" stroke="#ffe08a" strokeWidth="2.5" />
          <path d="M189.5 307v43" {...thin} stroke="#c2842a" />
          <path d="M184.8 362h4.4l-2.2 6z" fill={INK} {...thin} />
        </g>
      ),
    },
    {
      word: 'το στιλό',
      box: [225, 295, 48, 68],
      hits: [[219, 294, 57, 73]],
      accept: ['το στυλό'],
      art: (
        <g transform="rotate(35 249 329)">
          <path d="M247 289h4v8h-4z" fill="#c3ced6" {...line} />
          <path d="M244 350h10l-3.5 13h-3z" fill="#c3ced6" {...line} />
          <path d="M249 363v5" {...line} strokeWidth="2" />
          <path d="M243.5 299q0-3 3-3h5q3 0 3 3v51h-11z" fill="#3f7fb5" {...line} />
          <path d="M243.5 328h11v22h-11z" fill="#2f3a42" {...line} />
          <path d="M244 333h10M244 338h10M244 343h10" {...thin} stroke="#93a0b0" />
          <path d="M252 299h6v20q0 2-2 2t-2-2v-16h-2z" fill="#dfe7ea" {...thin} />
          <path d="M246.5 301v22" stroke="#a9d0ee" strokeWidth="2" strokeLinecap="round" />
        </g>
      ),
    },
    {
      word: 'ο μαρκαδόρος',
      box: [282, 295, 66, 70],
      hits: [[278, 293, 72, 74]],
      phrase: 1,
      art: (
        <>
          <g transform="rotate(35 311 329)">
            <path d="M307.5 356h7v7q0 5-3.5 5t-3.5-5z" fill="#2f8f4e" {...line} />
            <path d="M305 348h12l-2 9h-8z" fill="#dfe7ea" {...line} />
            <path d="M302 297q0-4 4-4h10q4 0 4 4v51h-18z" fill="#fff" {...line} />
            <path d="M302 304h18v28h-18z" fill="#4cb56c" {...line} />
            <path d="M302 297q0-4 4-4h10q4 0 4 4v3h-18z" fill="#2f8f4e" {...line} />
            <path d="M306.5 308v20" stroke="#a5e0b6" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g transform="rotate(12 332 349)">
            <path d="M324 338q0-3 3-3h10q3 0 3 3v23h-16z" fill="#2f8f4e" {...line} />
            <rect x="339" y="339" width="5" height="15" rx="1.5" fill="#4cb56c" {...thin} />
            <path d="M328 340v14" stroke="#7fd196" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </>
      ),
    },
  ],
}
