import type { Scene } from '../lib/scenes'
import { INK, line, thin, WOOD } from './pen'

/** Drawn for this app. Objects are listed from back to front. */

const COAT = '#c99a62'
const COAT_DARK = '#b07f48'
const BOOT = '#8a5a34'

/** The hook over the rail and the wooden shoulders; y is the middle of the rail. */
const hanger = (x: number, y: number, half: number) => (
  <>
    <path d={`M${x} ${y + 14}v-7q5-2 5-7a5 5 0 0 0-10 0`} fill="none" {...line} strokeWidth="2" />
    <path d={`M${x - half} ${y + 21}L${x} ${y + 13}l${half} 8`} fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M${x - half} ${y + 21}L${x} ${y + 13}l${half} 8`} fill="none" stroke={WOOD} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </>
)

const backdrop = (
  <>
    <rect width="360" height="250" fill="#f7e6dd" />
    <path d="M22 0v250M66 0v250M110 0v250M154 0v250M198 0v250M242 0v250M286 0v250M330 0v250" stroke="#f1dacf" strokeWidth="10" />
    <rect y="246" width="360" height="154" fill="#d9b083" />
    <path d="M250 280h110M250 322h110M250 366h110M312 250v30M336 280v42M300 322v44M334 366v34" stroke="#c59b6d" fill="none" />
    <rect y="242" width="360" height="8" fill="#fff" {...thin} />
    <path d="M0 14h360" stroke={INK} strokeWidth="6" />
    <path d="M0 14h360" stroke="#c3ced6" strokeWidth="3" />
    <path d="M152 110h140" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <path d="M152 110h140" stroke="#c3ced6" strokeWidth="3" strokeLinecap="round" />
    <rect x="-4" y="231" width="294" height="8" rx="2" fill={WOOD} {...line} />
    <path d="M-4 256h260l6 104H-4z" fill="#f3e3c8" {...line} />
    <path d="M-4 360h266v44H-4z" fill="#8fb0a4" {...line} />
    <path d="M10 370h196v22H10z" fill="none" {...thin} stroke="#6d9285" />
  </>
)

export const clothes: Scene = {
  id: 'clothes',
  title: 'Ρούχα',
  about: 'одежда',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'το παντελόνι', 'η τσάντα', 'το φόρεμα', 'το καπέλο', 'η μπλούζα',
    'το παπούτσι', 'η ομπρέλα', 'το πουκάμισο', 'τα γυαλιά', 'η φούστα',
    'ο καθρέφτης', 'το παλτό', 'το δαχτυλίδι', 'η κάλτσα', 'το πορτοφόλι',
    'το κασκόλ', 'η σακούλα', 'το γάντι', 'η μπότα', 'το μαγιό', 'η γραβάτα',
  ],
  objects: [
    {
      word: 'το παλτό',
      box: [5, 8, 70, 161],
      hits: [[0, 4, 78, 168]],
      accept: ['το πανωφόρι'],
      art: (
        <>
          {hanger(40, 14, 14)}
          <path d="M20 38Q9 42 8 58L6 126h13l4-50zM60 38q11 4 12 20l2 68H61l-4-50z" fill={COAT} {...line} />
          <path d="M6.5 117h13M60.5 117h13" {...thin} />
          <path d="M30 32q-9 2-13 8l3 126q20 4 40 0l3-126q-4-6-13-8l-10 18z" fill={COAT} {...line} />
          <path d="M30 32l10 18-1 36-16-23 5-5-8-4zM50 32L40 50l1 32 16-19-5-5 8-4z" fill={COAT_DARK} {...line} />
          <path d="M39 86v81" {...thin} />
          <path d="M22 122h12v6H22zM46 122h12v6H46z" fill={COAT_DARK} {...thin} />
          <circle cx="33" cy="93" r="2.6" fill={INK} />
          <circle cx="46" cy="93" r="2.6" fill={INK} />
          <circle cx="33" cy="109" r="2.6" fill={INK} />
          <circle cx="46" cy="109" r="2.6" fill={INK} />
        </>
      ),
    },
    {
      word: 'το φόρεμα',
      box: [79, 8, 66, 158],
      hits: [[79, 4, 66, 168]],
      accept: ['το φουστάνι'],
      phrase: 1,
      art: (
        <>
          {hanger(112, 14, 14)}
          <path d="M97 31q2 17 15 17t15-17l8 4 6 18-12 5q-3 14-3 26l18 74q-32 13-64 0l18-74q0-12-3-26l-12-5 6-18z" fill="#d9573f" {...line} />
          <path d="M104 96l-8 60M112 96v64M120 96l8 60" fill="none" {...thin} stroke="#a93d2a" />
          <path d="M97 82h30v8H97z" fill="#f2c14b" {...line} />
          <path d="M96 40q0 10 4 16" fill="none" stroke="#ef9580" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το πουκάμισο',
      box: [149, 8, 70, 95],
      hits: [[147, 4, 73, 100]],
      art: (
        <>
          {hanger(184, 14, 13)}
          <path d="M164 37q-10 4-11 16l-3 40h12l5-30zM204 37q10 4 11 16l3 40h-12l-5-30z" fill="#7fb6de" {...line} />
          <path d="M150.5 86h12M205.5 86h12" {...thin} />
          <path d="M172 32l-11 5 3 60q20 9 40 0l3-60-11-5-12 9z" fill="#7fb6de" {...line} />
          <path d="M171 48v50M177 54v47M191 54v47M197 48v50" stroke="#b9dbf1" strokeWidth="1.8" />
          <path d="M184 42v60" {...thin} />
          <path d="M173 29l11 12-8 10-9-15zM195 29l-11 12 8 10 9-15z" fill="#d6ebf8" {...line} />
          <path d="M189 58h11v10l-5.5 3-5.5-3z" fill="#7fb6de" {...thin} />
          <circle cx="184" cy="56" r="1.8" fill="#fff" {...thin} strokeWidth=".8" />
          <circle cx="184" cy="68" r="1.8" fill="#fff" {...thin} strokeWidth=".8" />
          <circle cx="184" cy="80" r="1.8" fill="#fff" {...thin} strokeWidth=".8" />
          <circle cx="184" cy="92" r="1.8" fill="#fff" {...thin} strokeWidth=".8" />
        </>
      ),
    },
    {
      word: 'η μπλούζα',
      box: [221, 8, 72, 87],
      hits: [[220, 4, 74, 96]],
      accept: ['το μπλουζάκι', 'η κοντομάνικη μπλούζα', 'το κοντομάνικο', 'το κοντομάνικο μπλουζάκι'],
      ru: 'футболка, блузка',
      art: (
        <>
          {hanger(257, 14, 12)}
          <path d="M243 31q14 16 28 0l11 4 10 20-13 7-3-6v38h-38V56l-3 6-13-7 10-20z" fill="#fff" {...line} />
          <path d="M238.8 62h36.4v7h-36.4zM238.8 75h36.4v7h-36.4z" fill="#f28a6a" />
          <path d="M243 31q14 16 28 0" fill="none" stroke={INK} strokeWidth="5" />
          <path d="M243 31q14 16 28 0" fill="none" stroke="#f28a6a" strokeWidth="2.5" />
          <path d="M238 56l1-10M276 56l-1-10" {...thin} />
        </>
      ),
    },
    {
      word: 'το παντελόνι',
      box: [301, 8, 48, 136],
      hits: [[296, 4, 62, 142]],
      art: (
        <>
          <path d="M325 24v-3q5-2 5-7a5 5 0 0 0-10 0M311 25h28" fill="none" {...line} strokeWidth="2" />
          <path d="M308 30h34l6 113h-19l-4-73-4 73h-19z" fill="#8a9558" {...line} />
          <path d="M307.5 38h35" {...thin} />
          <path d="M325 38v32M325 56q6-2 6-18" fill="none" {...thin} />
          <path d="M309 50q6-2 7-12M341 50q-6-2-7-12" fill="none" {...thin} />
          <path d="M314 62l-3 76M336 62l3 76" stroke="#6d7743" strokeWidth="1.5" />
          <path d="M312 22h5v10h-5zM333 22h5v10h-5z" fill="#c3ced6" {...thin} />
        </>
      ),
    },
    {
      word: 'η φούστα',
      box: [152, 104, 64, 66],
      hits: [[146, 105, 76, 68]],
      art: (
        <>
          <path d="M184 120v-3q5-2 5-7a5 5 0 0 0-10 0M172 121h24" fill="none" {...line} strokeWidth="2" />
          <path d="M170 132h28l17 32q-31 10-62 0z" fill="#8f6bb3" {...line} />
          <path d="M174 134l-9 32M181 134l-3 34M187 134l3 34M194 134l9 32" {...thin} stroke="#60437f" />
          <path d="M170 125h28v8h-28z" fill="#ab8acb" {...line} />
          <path d="M173 118h4v9h-4zM191 118h4v9h-4z" fill="#c3ced6" {...thin} />
        </>
      ),
    },
    {
      word: 'το μαγιό',
      box: [237, 104, 42, 78],
      hits: [[224, 105, 68, 78]],
      accept: ['το μπανιερό', 'το ολόσωμο μαγιό'],
      ru: 'купальник',
      art: (
        <>
          {hanger(258, 110, 11)}
          <g transform="translate(258 126) scale(1.15) translate(-258 -126)">
            <path d="M247 128v12M269 128v12" {...line} strokeWidth="5" />
            <path d="M243 137q6-2 7-4 3 9 8 9t8-9q1 2 7 4-4 9 0 21-9 3-11 16h-8q-2-13-11-16 4-12 0-21z" fill="#3f8fc9" {...line} />
            <path d="M247 128v10M269 128v10" stroke="#3f8fc9" strokeWidth="2.5" />
            <path d="M250 147h.1M258 149h.1M266 147h.1M253 155h.1M263 155h.1M258 162h.1" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </>
      ),
    },
    {
      word: 'το καπέλο',
      box: [7, 193, 72, 38],
      hits: [[0, 180, 82, 54]],
      accept: ['το ψάθινο καπέλο', 'η ψάθα'],
      ru: 'шляпа',
      art: (
        <>
          <ellipse cx="43" cy="222" rx="35" ry="8" fill="#f0cf7e" {...line} />
          <path d="M23 221q0-27 20-27t20 27q-20 6-40 0z" fill="#f5da94" {...line} />
          <path d="M23 212q20 6 40 0v9q-20 6-40 0z" fill="#d9573f" {...thin} />
          <path d="M30 208q1-7 6-9" fill="none" stroke="#fff3df" strokeWidth="3" strokeLinecap="round" />
          <path d="M14 223q6 4 14 5M72 223q-6 4-14 5" fill="none" {...thin} stroke="#c49c45" />
        </>
      ),
    },
    {
      word: 'η τσάντα',
      box: [87, 178, 56, 53],
      hits: [[83, 174, 62, 60]],
      accept: ['το τσαντάκι', 'η τσάντα χειρός', 'η γυναικεία τσάντα'],
      art: (
        <>
          <path d="M100 206v-10q0-14 15-14t15 14v10" fill="none" stroke={INK} strokeWidth="6" />
          <path d="M100 206v-10q0-14 15-14t15 14v10" fill="none" stroke="#3b7d78" strokeWidth="3" />
          <path d="M93 201h44l5 26q0 3-3 3H91q-3 0-3-3z" fill="#4f9a94" {...line} />
          <path d="M93 201h44l2 11q-24 9-48 0z" fill="#68b3ac" {...line} />
          <rect x="110" y="211" width="10" height="8" rx="2" fill="#f2c14b" {...line} />
        </>
      ),
    },
    {
      word: 'η μπότα',
      box: [151, 178, 56, 53],
      hits: [[147, 175, 62, 59]],
      accept: ['το μποτάκι'],
      phrase: 1,
      art: (
        <>
          <path d="M167 179h18v29q0 3 4 5l12 4q5 2 5 8v2h-39z" fill="#74492a" {...line} />
          <path d="M167 226h39v4h-39z" fill={INK} {...thin} />
          <path d="M152 181h19v28q0 3 4 5l12 4q5 2 5 8v1h-40z" fill={BOOT} {...line} />
          <path d="M152 226h40v4h-40z" fill={INK} {...thin} />
          <path d="M151.5 180h20v7h-20z" fill="#c98f55" {...line} />
          <path d="M157 192v16" stroke="#b98253" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το παπούτσι',
      box: [215, 199, 70, 32],
      hits: [[212, 184, 76, 50]],
      phrase: 1,
      art: (
        <>
          <path d="M232 203q8 4 15-2l13 10q22 1 24 11v4h-54z" fill="#2f4a6b" {...line} />
          <path d="M230 226h54v4h-54z" fill={INK} {...thin} />
          <path d="M217 203q9 5 17-1l13 11q22 1 24 11v3h-54q-2-12 0-24z" fill="#3f6597" {...line} />
          <path d="M216 226h55v4h-55z" fill={INK} {...thin} />
          <path d="M253 214q-3 5-1 12" fill="none" {...thin} />
          <path d="M235 211l5-5M240 215l5-5M245 218l4-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'ο καθρέφτης',
      box: [299, 151, 54, 146],
      hits: [[298, 147, 62, 154]],
      accept: ['ο καθρέπτης'],
      art: (
        <>
          <path d="M310 294l8-24M342 294l-8-24" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M310 294l8-24M342 294l-8-24" stroke="#a96f3a" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="326" cy="216" rx="26" ry="64" fill={WOOD} {...line} />
          <ellipse cx="326" cy="216" rx="20" ry="57.5" fill="#d5edf6" {...thin} />
          <path d="M315 214l20-28M315 232l23-33M322 240l15-21" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'τα γυαλιά',
      box: [6, 264, 64, 34],
      hits: [[0, 257, 75, 47]],
      accept: ['τα γυαλιά οράσεως', 'τα γυαλιά μυωπίας'],
      art: (
        <>
          <path d="M9 282q1-14 9-16M67 282q-1-14-9-16" fill="none" {...line} strokeWidth="3" />
          <circle cx="22" cy="284" r="12" fill="#eaf6fb" stroke={INK} strokeWidth="4" />
          <circle cx="54" cy="284" r="12" fill="#eaf6fb" stroke={INK} strokeWidth="4" />
          <path d="M34 282q4-5 8 0" fill="none" {...line} strokeWidth="4" />
          <path d="M17 286l7-8M49 286l7-8" stroke="#b5dcec" strokeWidth="3" strokeLinecap="round" />
        </>
      ),
    },
    {
      word: 'το πορτοφόλι',
      box: [80, 262, 52, 41],
      hits: [[76, 257, 60, 49]],
      phrase: 1,
      art: (
        <>
          <path d="M86 266l36-3 2 16H87z" fill="#8cc08a" {...line} />
          <path d="M91 270h38v12H91z" fill="#b5dba9" {...line} />
          <circle cx="110" cy="275" r="3" fill="#6da56d" />
          <rect x="81" y="275" width="49" height="27" rx="4" fill="#a5553a" {...line} />
          <path d="M85 279h41M85 298h41" {...thin} stroke="#e0a088" strokeDasharray="3 2.5" />
          <path d="M131 283h-13q-5 0-5 5.5t5 5.5h13z" fill="#c26d4e" {...line} />
          <circle cx="119" cy="288.5" r="2.3" fill="#f2c14b" {...thin} />
        </>
      ),
    },
    {
      word: 'το δαχτυλίδι',
      box: [144, 260, 30, 44],
      hits: [[137, 257, 41, 50]],
      accept: ['το δακτυλίδι', 'το μονόπετρο'],
      art: (
        <>
          <circle cx="159" cy="289" r="11.5" fill="none" stroke={INK} strokeWidth="6.5" />
          <circle cx="159" cy="289" r="11.5" fill="none" stroke="#f2c14b" strokeWidth="3.5" />
          <path d="M152 262h14l5 6-12 12-12-12z" fill="#bfe6f5" {...line} />
          <path d="M147 268h24M155 268l4 12 4-12-4-6z" fill="#eaf6fb" {...thin} strokeWidth=".9" />
        </>
      ),
    },
    {
      word: 'η γραβάτα',
      box: [184, 262, 24, 90],
      hits: [[179, 257, 34, 101]],
      art: (
        <>
          <path d="M192 274h8l7 62-11 15-11-15z" fill="#b8434a" {...line} />
          <path d="M191 291l10-8M189 308l13.5-10.5M187 325l17-13M186 338l19-14.5" stroke="#f2c14b" strokeWidth="3" />
          <path d="M192 274h8l7 62-11 15-11-15z" fill="none" {...line} />
          <path d="M188 263h16l-4 12h-8z" fill="#cf5b5d" {...line} />
        </>
      ),
    },
    {
      word: 'η κάλτσα',
      box: [9, 307, 56, 47],
      hits: [[2, 304, 72, 54]],
      accept: ['το καλτσάκι'],
      art: (
        <>
          <path d="M26 308h16v20l16 9q8 5 5 11t-11 4l-22-8q-5-3-5-9z" fill="#e2a23b" {...line} />
          <path d="M11 309h17v20l15 8q8 5 5 11t-11 4l-21-8q-6-3-6-9z" fill="#f2c14b" {...line} />
          <path d="M10.5 321h17M10.3 327h17.5" stroke="#3f7fb5" strokeWidth="3" />
          <path d="M11 309h17v20l15 8q8 5 5 11t-11 4l-21-8q-6-3-6-9z" fill="none" {...line} />
          <path d="M39 335q9 5 9.5 9 0 9-11.5 8-4-9 2-17z" fill="#3f7fb5" {...thin} />
          <path d="M10.5 309h18v7h-18z" fill="#3f7fb5" {...line} />
        </>
      ),
    },
    {
      word: 'το γάντι',
      box: [92, 306, 46, 50],
      hits: [[84, 306, 64, 52]],
      phrase: 1,
      art: (
        <>
          <path d="M108 328l-2-13M115 326v-15M122 326l2-14M129 329l4-11M108 339l-10-10" stroke={INK} strokeWidth="9.5" strokeLinecap="round" />
          <path d="M104 325h28l-2 20h-22l-4-6z" fill="#5fae8a" {...line} />
          <path d="M108 330l-2-15M115 328v-17M122 328l2-16M129 331l4-13M110 341l-12-12" stroke="#5fae8a" strokeWidth="6.3" strokeLinecap="round" />
          <rect x="106" y="344" width="26" height="11" rx="3" fill="#f3e3c8" {...line} />
          <path d="M112 346v7M119 346v7M126 346v7" {...thin} stroke="#b59b72" />
          <path d="M113 334l5 4 6-5" fill="none" {...thin} stroke="#35775a" />
        </>
      ),
    },
    {
      word: 'το κασκόλ',
      box: [215, 262, 40, 131],
      hits: [[214, 257, 46, 141]],
      art: (
        <>
          <path d="M238 385v6M242 385v6M246 385v6M250 385v6" stroke="#7a55a0" strokeWidth="2" strokeLinecap="round" />
          <path d="M237 308h13l2 76h-16z" fill="#7a55a0" />
          <path d="M237 336h13.5M237 350h14M237 364h14.5M236.5 376h15" stroke="#f2c14b" strokeWidth="4" />
          <path d="M237 308h13l2 76h-16z" fill="none" {...line} />
          <path d="M217 298.5q-3-35.5 18-35.5t18 35.5zM228 298.5h14q1-22.5-7-22.5t-7 22.5z" fill="#8f6bb3" fillRule="evenodd" {...line} />
          <path d="M219 370v6M223.5 370v6M228 370v6M232.5 370v6" stroke="#8f6bb3" strokeWidth="2" strokeLinecap="round" />
          <path d="M220 310h14l1 59h-18z" fill="#8f6bb3" />
          <path d="M219.5 328h14.5M219 342h15M218 356h16.5" stroke="#f2c14b" strokeWidth="4" />
          <path d="M220 310h14l1 59h-18z" fill="none" {...line} />
          <path d="M217 298q18-7 36 0l-2 15q-16 5-32 0z" fill="#a483c4" {...line} />
        </>
      ),
    },
    {
      word: 'η ομπρέλα',
      box: [255, 250, 33, 147],
      hits: [[255, 248, 42, 150]],
      art: (
        <g transform="rotate(-3.7 282 394)">
          <path d="M282 288v-25q0-8-6.5-8t-6.5 8" fill="none" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
          <path d="M282 288v-25q0-8-6.5-8t-6.5 8" fill="none" stroke={WOOD} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M282 376v18" {...line} strokeWidth="3.5" />
          <path d="M271 292l5-7 6 5 6-5 6 7-9 90h-6z" fill="#e8743b" {...line} />
          <path d="M276 286l4 94M288 286l-4 94" {...thin} stroke="#a94c1d" />
          <path d="M272.5 312l19.5-4-.6 7-18.2 4z" fill="#f2c14b" {...thin} />
        </g>
      ),
    },
    {
      word: 'η σακούλα',
      box: [303, 309, 52, 86],
      hits: [[299, 303, 60, 95]],
      accept: ['η πλαστική σακούλα', 'η νάιλον σακούλα', 'το σακουλάκι'],
      art: (
        <>
          <path d="M307 338l2-24q0-4 5-4t5 4l1 18q9 11 18 0l1-18q0-4 5-4t5 4l2 24 3 50q-25 11-50 0z" fill="#a9dcc0" {...line} />
          <path d="M314 316v22M344 316v22M320 332q0 9-4 15M338 332q0 9 4 15M310 380q3-6 2-14M348 380q-3-6-2-14" fill="none" {...thin} stroke="#5b9d7b" />
          <circle cx="329" cy="366" r="11" fill="#fff" />
          <path d="M329 373q-13-8-6-12 4-2 6 2 2-4 6-2 7 4-6 12z" fill="#d9573f" />
        </>
      ),
    },
  ],
}
