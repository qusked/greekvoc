import type { Scene } from '../lib/scenes'
import { INK, line, thin, WOOD } from './pen'

/** Drawn for this app. Objects are listed from back to front. */

const STEEL = '#c3ced6'
const WHITE = '#fbfcfc'
const SHADE = '#dfe8ec'

const backdrop = (
  <>
    <rect width="360" height="236" fill="#fbeedb" />
    <rect y="124" width="360" height="110" fill="#d3e8e3" />
    <path d="M0 152h360M0 180h360M0 208h360M28 124v110M56 124v110M84 124v110M112 124v110M140 124v110M168 124v110M196 124v110M224 124v110M252 124v110M280 124v110M308 124v110M336 124v110" stroke="#bfdad3" fill="none" />
    <rect y="119" width="360" height="6" fill="#8dbdb2" {...thin} />
    <rect y="232" width="360" height="90" fill="#dcc7ae" />
    <path d="M0 254h360M0 284h360M40 232l-18 90M100 232l-10 90M160 232l-4 90M220 232l4 90M280 232l10 90M335 232l16 90" stroke="#c9b196" fill="none" />
    <path d="M0 232h360" {...line} />
    <rect x="-4" y="318" width="368" height="66" fill={WOOD} {...line} />
    <path d="M0 340h360M0 362h360" stroke="#b67d45" fill="none" />
    <rect x="-4" y="384" width="368" height="20" fill="#a96f3a" {...line} />
  </>
)

export const bathroom: Scene = {
  id: 'bathroom',
  title: 'Μπάνιο',
  about: 'ванная',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'η τουαλέτα', 'το σαπούνι', 'ο καθρέφτης', 'η πετσέτα', 'το ντους',
    'η οδοντόβουρτσα', 'το παράθυρο', 'το πλυντήριο', 'η βρύση', 'το σαμπουάν',
    'η μπανιέρα', 'η σκούπα', 'η οδοντόκρεμα', 'ο νιπτήρας', 'η χτένα',
    'ο κάδος', 'ο θερμοσίφωνας', 'το απορρυπαντικό',
  ],
  objects: [
    {
      word: 'το παράθυρο',
      box: [61, 19, 72, 84],
      hits: [[58, 12, 78, 98]],
      accept: ['το παραθυράκι'],
      art: (
        <>
          <rect x="65" y="20" width="64" height="76" rx="2" fill="#fff" {...line} />
          <rect x="71" y="26" width="52" height="64" fill="#aedcf2" {...thin} />
          <path d="M71 90V78q10-10 22-3 14-11 30 0v15z" fill="#8cc08a" />
          <circle cx="111" cy="39" r="6" fill="#ffd95e" />
          <path d="M97 26v64M71 54h52" stroke="#fff" strokeWidth="6" />
          <path d="M94 26v25H71M100 26v25h23M94 90V57H71M100 90V57h23" {...thin} fill="none" />
          <path d="M100 68h5" {...line} strokeWidth="3" />
          <rect x="62" y="95" width="70" height="7" rx="2" fill="#fff" {...line} />
        </>
      ),
    },
    {
      word: 'το ντους',
      box: [5, 12, 50, 126],
      hits: [[0, 4, 57, 134]],
      accept: ['το ντουζ', 'η ντουζιέρα'],
      art: (
        <>
          <path d="M14 135V32q0-15 13-15t12 14" fill="none" stroke={INK} strokeWidth="8" />
          <path d="M14 134V32q0-15 13-15t12 14" fill="none" stroke={STEEL} strokeWidth="5" />
          <path d="M8 60h12M8 134h12" {...line} strokeWidth="4" />
          <path d="M25 41q1-11 14-11t14 11z" fill={STEEL} {...line} />
          <rect x="24" y="40" width="30" height="5" rx="2" fill="#8ea5b1" {...line} />
          <path d="M29 52v9M39 52v9M49 52v9M34 67v9M44 67v9M29 82v9M39 82v9M49 82v9M34 97v9M44 97v9M29 112v9M39 112v9M49 112v9" stroke="#5db4e4" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η μπανιέρα',
      box: [2, 136, 130, 124],
      hits: [[0, 138, 134, 124]],
      accept: ['ο λουτήρας'],
      art: (
        <>
          <path d="M26 240q-9 4-7 17h9q0-9 8-14zM108 240q9 4 7 17h-9q0-9-8-14z" fill="#f2c14b" {...line} />
          <path d="M20 158q-3-10 8-11 3-10 14-7 8-6 15 1 10-5 15 4 11-2 11 8 10-1 9 6z" fill="#fff" {...line} />
          <circle cx="35" cy="150" r="3.5" fill="#d7eef8" {...thin} strokeWidth=".8" />
          <circle cx="55" cy="149" r="4.5" fill="#d7eef8" {...thin} strokeWidth=".8" />
          <circle cx="71" cy="153" r="3" fill="#d7eef8" {...thin} strokeWidth=".8" />
          <path d="M9 164h116q0 50-14 70-7 11-18 11H41q-11 0-18-11Q9 214 9 164z" fill={WHITE} {...line} />
          <path d="M112 169q-1 42-11 59-6 9-14 10H46q-8 0-13-6 4 9 10 9h48q10 0 16-9 11-18 13-63z" fill={SHADE} />
          <rect x="3" y="157" width="128" height="10" rx="5" fill="#fff" {...line} />
          <path d="M22 178q2 28 9 42" fill="none" stroke="#e8f0f3" strokeWidth="5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η πετσέτα',
      box: [141, 36, 46, 86],
      hits: [[138, 29, 52, 98]],
      accept: ['η πετσέτα μπάνιου', 'η πετσέτα του μπάνιου'],
      art: (
        <g transform="translate(0 -5)">
          <path d="M143 47h42" {...line} strokeWidth="5" />
          <path d="M143 47h42" stroke={STEEL} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M148 44h32v65h-32z" fill="#c9672f" {...line} />
          <path d="M146 44q0-2 3-2h29q3 0 3 2v75h-35z" fill="#f0924e" {...line} />
          <path d="M147 98h33M147 106h33" stroke="#fff3df" strokeWidth="4" />
          <path d="M155 50v41M172 50v41" stroke="#d97a38" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M148 121v4M153 121v4M158 121v4M163.5 121v4M169 121v4M174 121v4M179 121v4" stroke="#d97a38" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ),
    },
    {
      word: 'ο καθρέφτης',
      box: [198, 19, 58, 94],
      hits: [[194, 12, 66, 108]],
      accept: ['ο καθρέπτης'],
      art: (
        <g transform="translate(0 -6)">
          <path d="M199 118V55q0-29 28-29t28 29v63z" fill="#3f8f88" {...line} />
          <path d="M205 112V56q0-24 22-24t22 24v56z" fill="#d5edf6" {...thin} />
          <path d="M213 66l20-24M213 82l27-32M221 90l20-24" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </g>
      ),
    },
    {
      word: 'ο θερμοσίφωνας',
      box: [271, 5, 58, 97],
      hits: [[264, 0, 72, 105]],
      accept: ['ο θερμοσίφων', 'το μπόιλερ'],
      art: (
        <>
          <path d="M289 80v20M311 80v20" stroke={INK} strokeWidth="7" />
          <path d="M289 80v19" stroke="#4a94cf" strokeWidth="4" />
          <path d="M311 80v19" stroke="#d9573f" strokeWidth="4" />
          <path d="M285 100h8M307 100h8" {...line} strokeWidth="3.5" />
          <path d="M272 20q0-14 28-14t28 14v53q0 14-28 14t-28-14z" fill={WHITE} {...line} />
          <path d="M317 10q9 3 9 10v53q0 7-9 10z" fill={SHADE} />
          <path d="M272 23q0 9 28 9t28-9" fill="none" {...thin} stroke="#9fb1bb" />
          <path d="M280 38v28" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <circle cx="300" cy="54" r="11" fill="#fff" {...line} />
          <path d="M293 58a8 8 0 0 1 3-10.5" fill="none" stroke="#4a94cf" strokeWidth="3" />
          <path d="M307 58a8 8 0 0 0-3-10.5" fill="none" stroke="#d9573f" strokeWidth="3" />
          <path d="M300 55l4-6" {...line} strokeWidth="2" />
          <circle cx="300" cy="75" r="2.5" fill="#f28a2e" {...thin} strokeWidth=".8" />
        </>
      ),
    },
    {
      word: 'η τουαλέτα',
      example: ['Η *τουαλέτα* είναι δίπλα στην μπανιέρα.', 'Унитаз стоит рядом с ванной.'],
      box: [135, 150, 56, 114],
      hits: [[134, 142, 57, 122]],
      ru: 'унитаз',
      accept: ['η λεκάνη', 'η λεκάνη της τουαλέτας'],
      art: (
        <>
          <path d="M145 206h30q0 18-10 26l4 30h-28v-56z" fill={WHITE} {...line} />
          <path d="M141 206h48q0 25-22 30-14 2-26-4z" fill={WHITE} {...line} />
          <path d="M184 211q-3 17-18 21-9 2-17-1 25-2 30-20z" fill={SHADE} />
          <path d="M144 254h20" {...thin} stroke="#b5c4cc" />
          <path d="M155 200l3-40q1-5 5-4t4 5l-4 39z" fill="#fff" {...line} />
          <rect x="152" y="199" width="38" height="8" rx="4" fill="#fff" {...line} />
          <rect x="138" y="158" width="17" height="49" rx="2" fill={WHITE} {...line} />
          <rect x="136" y="153" width="21" height="7" rx="2" fill="#fff" {...line} />
          <path d="M143 152h7" {...line} strokeWidth="3.5" />
          <path d="M143 168v27" stroke={SHADE} strokeWidth="4" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'ο νιπτήρας',
      box: [192, 168, 68, 96],
      hits: [[191, 170, 70, 96]],
      phrase: 1,
      art: (
        <>
          <path d="M215 200h22l5 62h-32z" fill={WHITE} {...line} />
          <path d="M231 204h4l4 56h-6z" fill={SHADE} />
          <path d="M196 178h60q0 31-22 31h-16q-22 0-22-31z" fill={WHITE} {...line} />
          <path d="M250 184q-2 20-17 21h-7q14-3 17-21z" fill={SHADE} />
          <ellipse cx="226" cy="177" rx="33" ry="8" fill="#fff" {...line} />
          <ellipse cx="226" cy="178" rx="25" ry="4.8" fill="#a9c3cf" {...thin} />
        </>
      ),
    },
    {
      word: 'η βρύση',
      box: [207, 130, 43, 45],
      hits: [[200, 125, 54, 48]],
      accept: ['η μπαταρία'],
      art: (
        <g transform="translate(0 -3)">
          <path d="M238 173v-24q0-11-11-11t-11 11v6" fill="none" stroke={INK} strokeWidth="9" />
          <path d="M238 172v-23q0-11-11-11t-11 11v5" fill="none" stroke={STEEL} strokeWidth="6" />
          <path d="M210 155h12" {...line} strokeWidth="3.5" />
          <path d="M216 161q-5 8 0 9 5-1 0-9z" fill="#5db4e4" {...thin} strokeWidth=".8" />
          <path d="M232 173h12" {...line} strokeWidth="5" />
          <path d="M239 156l7-4" {...line} stroke="#d9573f" strokeWidth="5" />
        </g>
      ),
    },
    {
      word: 'το πλυντήριο',
      box: [262, 168, 64, 98],
      hits: [[261, 164, 65, 104]],
      accept: ['το πλυντήριο ρούχων'],
      art: (
        <>
          <path d="M270 262v3M320 262v3" {...line} strokeWidth="5" />
          <rect x="263" y="169" width="62" height="93" rx="4" fill="#eef3f5" {...line} />
          <path d="M263 189h62" {...line} />
          <rect x="268" y="174" width="19" height="10" rx="2" fill="#fff" {...thin} />
          <circle cx="299" cy="179" r="5" fill="#54606a" {...thin} />
          <path d="M299 179v-4" stroke="#fff" strokeWidth="1.5" />
          <rect x="308" y="175" width="13" height="8" rx="1.5" fill="#2e3b36" />
          <path d="M311 179h7" stroke="#7fe0a5" strokeWidth="2" />
          <circle cx="295" cy="225" r="26" fill={STEEL} {...line} />
          <circle cx="295" cy="225" r="19" fill="#a9dcf2" {...line} />
          <path d="M277 229q8-6 17 0t19-1q-2 15-18 15-15 0-18-14z" fill="#5aa9da" />
          <path d="M282 226q4-9 11-5 6-7 12 2 5 9-3 12-13 5-20-9z" fill="#e2703a" {...thin} />
          <circle cx="303" cy="215" r="3" fill="#fff" />
          <circle cx="286" cy="236" r="2.5" fill="#fff" />
          <path d="M283 218q3-6 8-7" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M318 221v9" {...line} strokeWidth="4" />
        </>
      ),
    },
    {
      word: 'το απορρυπαντικό',
      box: [272, 111, 42, 58],
      hits: [[265, 107, 54, 61]],
      ru: 'средство для стирки',
      accept: ['το απορρυπαντικό ρούχων', 'το απορρυπαντικό πλυντηρίου'],
      art: (
        <>
          <path fillRule="evenodd" d="M280 122h15q15 1 18 14v28q0 4-4 4h-32q-4 0-4-4v-32q0-7 7-10zM299 130v11h8q-1-9-8-11z" fill="#8f6bb3" {...line} />
          <rect x="279" y="112" width="17" height="11" rx="2" fill="#f2c14b" {...line} />
          <path d="M284 115v5M288 115v5M292 115v5" {...thin} stroke="#b98a22" />
          <rect x="277" y="144" width="32" height="20" rx="2" fill="#fff" {...thin} />
          <path d="M288 147l-6 3 2 4 3-1v8h11v-8l3 1 2-4-6-3q-4.5 3-9 0z" fill="#5db4e4" {...thin} strokeWidth=".9" />
          <path d="M278 130v8" stroke="#b79ad3" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η σκούπα',
      box: [327, 145, 31, 147],
      hits: [[326, 138, 34, 157]],
      ru: 'метла, щётка для пола',
      art: (
        <>
          <path d="M343 150v94" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
          <path d="M343 150v94" stroke="#d9573f" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M335 252h16q3 20 6 36-14 5-28 0 3-16 6-36z" fill="#f2c14b" {...line} />
          <path d="M338 260l-3 26M343 260v28M348 260l3 26" {...thin} stroke="#b98a22" />
          <path d="M338 238h10l4 15h-18z" fill="#3f7fb5" {...line} />
          <path d="M334 264q9 3 18 0" fill="none" stroke="#d9573f" strokeWidth="2.5" />
        </>
      ),
    },
    {
      word: 'ο κάδος',
      box: [144, 266, 46, 47],
      hits: [[139, 264, 56, 52]],
      accept: ['ο κάδος σκουπιδιών', 'ο κάδος των σκουπιδιών', 'ο κάδος απορριμμάτων', 'ο κάδος των απορριμμάτων', 'ο σκουπιδοτενεκές', 'ο σκουπιδοντενεκές', 'το καλάθι', 'το καλάθι των σκουπιδιών', 'το καλάθι των αχρήστων', 'το καλάθι αχρήστων', 'το καλάθι απορριμμάτων', 'ο κάδος ανακύκλωσης'],
      art: (
        <>
          <path d="M150 284l-2-8 6-6 7 2 4 6 1 7zM171 284l1-9 6-5 7 4 1 7-3 4z" fill="#fff" {...line} />
          <path d="M152 276l5 1 2 5M176 275l3 4 5-1" fill="none" {...thin} stroke="#9fb1bb" />
          <path d="M158 284l-1-9 5-7 8-1 6 6 1 7-3 4z" fill="#fff" {...line} />
          <path d="M162 273l5 2 3-3M167 275l-1 5" fill="none" {...thin} stroke="#9fb1bb" />
          <path d="M148 284h38l-4 24q-.6 4-5 4h-20q-4.4 0-5-4z" fill="#5d8fb8" {...line} />
          <path d="M159 291l1.5 15M167 291v15M175 291l-1.5 15" {...line} stroke="#3d6a8f" strokeWidth="2.4" />
          <rect x="145" y="281" width="44" height="7" rx="3" fill="#7fabd0" {...line} />
        </>
      ),
    },
    {
      word: 'το σαμπουάν',
      box: [16, 281, 44, 94],
      hits: [[8, 276, 60, 104]],
      art: (
        <>
          <path d="M25 303h26q8 4 8 14v50q0 7-7 7H24q-7 0-7-7v-50q0-10 8-14z" fill="#4cab8c" {...line} />
          <path d="M26 288q0-6 6-6h12q6 0 6 6v15H26z" fill="#fff3df" {...line} />
          <path d="M26 291h24" {...thin} />
          <rect x="21" y="322" width="34" height="40" rx="4" fill="#fff" {...thin} />
          <path d="M29 355V342q0-10 9-10t9 10v13z" fill="#8a5a3a" {...thin} />
          <path d="M28 361q0-7 10-7t10 7z" fill="#f3c9a5" {...thin} />
          <circle cx="38" cy="346" r="6.5" fill="#f3c9a5" {...thin} />
          <path d="M29 341q-4-3 0-7 0-6 6-5 4-4 8 0 6 0 5 6 3 4-1 6-3 2-5-1-4 3-7 0-4 3-6 1z" fill="#fff" {...thin} />
          <circle cx="50" cy="330" r="2.4" fill="#d7eef8" {...thin} strokeWidth=".8" />
          <circle cx="26" cy="328" r="1.8" fill="#d7eef8" {...thin} strokeWidth=".8" />
          <path d="M23 310v7" stroke="#a5dcc8" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το σαπούνι',
      box: [77, 325, 66, 51],
      hits: [[72, 319, 76, 63]],
      accept: ['το σαπουνάκι'],
      art: (
        <>
          <path d="M78 357h64l-7 14q-2 4-7 4H92q-5 0-7-4z" fill="#5d9bd0" {...line} />
          <path d="M85 346q0-7 7-7h36q7 0 7 7v11H85z" fill="#d96f86" {...line} />
          <rect x="85" y="336" width="50" height="16" rx="8" fill="#f3a2b2" {...line} />
          <rect x="94" y="340" width="32" height="8" rx="4" fill="none" {...thin} stroke="#c75f78" />
          <circle cx="126" cy="335" r="7" fill="#e3f4fb" {...thin} />
          <circle cx="136" cy="341" r="4.5" fill="#e3f4fb" {...thin} />
          <circle cx="115" cy="331" r="4" fill="#e3f4fb" {...thin} />
          <path d="M123 334q1-3 3-3" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      ),
    },
    {
      word: 'η οδοντόβουρτσα',
      box: [154, 321, 98, 23],
      hits: [[149, 316, 106, 34]],
      art: (
        <>
          <path d="M160 324v11M165 324v11M170 324v11M175 324v11M180 324v11" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <path d="M160 324v11M170 324v11M180 324v11" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M165 324v11M175 324v11" stroke="#5db4e4" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M159 334h24q8 0 14-1 8-3 18-2h30q6 0 6 6t-6 6h-34q-8 0-14-2h-38q-4 0-4-3.5t4-3.5z" fill="#d9573f" {...line} />
          <path d="M216 337h26" stroke="#f3a99c" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'η οδοντόκρεμα',
      box: [155, 351, 98, 29],
      hits: [[149, 350, 106, 34]],
      accept: ['η οδοντόπαστα'],
      art: (
        <>
          <path d="M163 352l66 5q7 2 7 8t-7 8l-66 6z" fill="#fff" {...line} />
          <path d="M163 367q34 4 73-2 0 6-7 8l-66 6z" fill="#4a94cf" />
          <path d="M163 364q34 4 73-1" fill="none" stroke="#d9573f" strokeWidth="3" />
          <path d="M163 352l66 5q7 2 7 8t-7 8l-66 6z" fill="none" {...line} />
          <rect x="156" y="352" width="8" height="27" rx="1.5" fill="#dfe8ec" {...line} />
          <rect x="236" y="358" width="16" height="14" rx="2" fill="#4a94cf" {...line} />
          <path d="M241 361v8M246 361v8" {...thin} stroke="#2f6797" />
          <path d="M184 357q4-3 7 0 4-3 7 0 3 4 0 9l-2 7q-2 2-3-2l-2-3-2 3q-1 4-3 2l-2-7q-3-5 0-9z" fill="#fff" {...thin} />
        </>
      ),
    },
    {
      word: 'η χτένα',
      box: [264, 329, 88, 38],
      hits: [[257, 319, 100, 62]],
      accept: ['η κτένα', 'η τσατσάρα'],
      art: (
        <g transform="rotate(-6 308 348)">
          <path d="M273 342v20M278 342v20M283 342v20M288 342v20M293 342v20M298 342v20M303 342v20M308 342v20M313 342v20M318 342v20M323 342v20" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M273 342v20M278 342v20M283 342v20M288 342v20M293 342v20M298 342v20M303 342v20M308 342v20M313 342v20M318 342v20M323 342v20" stroke="#a98ac9" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M271 335h50q8 0 14-1h9q7 0 7 6.5t-7 6.5h-9q-8 0-14-1h-50q-5 0-5-5.5t5-5.5z" fill="#8f6bb3" {...line} />
          <path d="M274 339h40" stroke="#b79ad3" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ),
    },
  ],
}
