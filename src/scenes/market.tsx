import type { Scene } from '../lib/scenes'
import { INK, line, thin, WOOD } from './pen'

/** Drawn for this app. Objects are listed from back to front. Each is drawn around the middle of its own base. */

const BOARD = '#a96f3a'
const LEAF = '#5fae62'
const LEAF_DARK = '#3d7a45'

/** The front of a wooden crate, 64 wide; the goods are drawn before it. */
const crate = (
  <>
    <rect x="-31" y="-21" width="62" height="9.5" rx="1.5" fill="#dfae72" {...line} />
    <rect x="-31" y="-10.5" width="62" height="9.5" rx="1.5" fill="#dfae72" {...line} />
    <path d="M-26-21v20M26-21v20" stroke={BOARD} strokeWidth="5" />
    <path d="M-12-16.5h22M-8-6h20" stroke="#c48f52" strokeLinecap="round" />
  </>
)

const inside = <path d="M-29-27h58v12h-58z" fill="#8a5a34" {...line} />

const tomato = (
  <>
    <path d="M0-9q6-4 10-1 4 4 3 10-2 11-13 11t-13-11q-1-6 3-10 4-3 10 1z" fill="#e0452f" {...line} />
    <path d="M0-8l-7-2 4 5-3 4 6-3 6 3-3-4 4-5z" fill={LEAF_DARK} {...thin} strokeWidth=".8" />
    <path d="M0-8v-4" {...line} stroke={LEAF_DARK} strokeWidth="2.4" />
    <path d="M-9 1q0 4 3 6" fill="none" stroke="#f59a86" strokeWidth="2.4" strokeLinecap="round" />
  </>
)

const lemon = (
  <>
    <path d="M-17 0q2-1 4-4 4-7 13-7t13 7q2 3 4 4-2 1-4 4-4 7-13 7t-13-7q-2-3-4-4z" fill="#fbdc3c" {...line} />
    <path d="M-8-3q3-4 8-4" fill="none" stroke="#fff6b8" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M3 5h.1M7 2h.1M-2 6h.1" stroke="#d3a91c" strokeWidth="1.6" strokeLinecap="round" />
  </>
)

const eggplant = (
  <>
    <path d="M-5-18q-1 9-5 16-5 9-2 16 3 7 12 7t12-7q3-7-2-16-4-7-5-16z" fill="#6a3d86" {...line} />
    <path d="M-6 0q-4 7-2 12" fill="none" stroke="#a67cc0" strokeWidth="3" strokeLinecap="round" />
    <path d="M-7-19q7-4 14 0l1 8-5-3-3 6-3-6-5 3z" fill={LEAF} {...thin} />
    <path d="M0-20q0-4 3-6" fill="none" {...line} stroke={LEAF_DARK} strokeWidth="3.6" />
  </>
)

const apple = (
  <>
    <path d="M0-10q5-5 11-2 6 4 4 12-3 13-10 13-3 0-5-1-2 1-5 1-7 0-10-13-2-8 4-12 6-3 11 2z" fill="#9bc84a" {...line} />
    <path d="M-5-10q5 4 10 0" fill="none" {...thin} />
    <path d="M0-9q0-5 3-8" fill="none" {...line} stroke="#6b3f22" strokeWidth="2.4" />
    <path d="M3-13q3-6 11-5-3 7-11 5z" fill={LEAF_DARK} {...thin} />
    <path d="M-10-3q0 5 3 9" fill="none" stroke="#dcf0a4" strokeWidth="2.6" strokeLinecap="round" />
  </>
)

const carrot = (
  <>
    <path d="M-13 0q-8-7-17-6M-13 0q-9-1-17 1M-13 0q-7 5-15 7" fill="none" stroke={LEAF_DARK} strokeWidth="4.5" strokeLinecap="round" />
    <path d="M-13 0q-8-7-17-6M-13 0q-9-1-17 1M-13 0q-7 5-15 7" fill="none" stroke={LEAF} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-12-7q-4 1-4 7t4 7q22 0 43-6-20-8-43-8z" fill="#f28a2e" {...line} />
    <path d="M-6-6q2 3 1 6M4 6q1-3 0-5M12-5q2 2 1 5" fill="none" {...thin} stroke="#c4621a" />
  </>
)

const cucumber = (
  <>
    <rect x="-31" y="-7.5" width="62" height="15" rx="7.5" fill="#4f9a4a" {...line} />
    <path d="M-23-2.5h20M3-2.5h18M-16 3h26" stroke="#8cc77a" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M-31 0h-2.5" {...line} strokeWidth="3" />
  </>
)

const orange = (
  <>
    <circle r="13" fill="#f7952b" {...line} />
    <path d="M-8-3q2-5 7-6" fill="none" stroke="#ffc987" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M3 5h.1M7 1h.1M-2 7h.1M6 7h.1" stroke="#cf6d10" strokeWidth="1.6" strokeLinecap="round" />
  </>
)

const pepper = (
  <>
    <path d="M0-12q6-4 11-1 6 4 4 13-1 9-5 14-3 4-6 1-2 3-4 3t-4-3q-3 3-6-1-4-5-5-14-2-9 4-13 5-3 11 1z" {...line} />
    <path d="M-5-8q-3 9 1 20M5-8q3 9-1 20" fill="none" {...thin} strokeOpacity=".5" />
    <path d="M-11-4q-1 6 2 11" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M-6-12q6-4 12 0-6 4-12 0z" fill={LEAF} {...thin} />
    <path d="M0-13q0-6 5-7" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
    <path d="M0-13q0-6 5-7" fill="none" stroke={LEAF} strokeWidth="3" strokeLinecap="round" />
  </>
)

const onion = (
  <>
    <path d="M-2-19q1 6-6 9-9 4-9 12 0 11 17 11t17-11q0-8-9-12-7-3-5-10l-2 3z" fill="#d08a3c" {...line} />
    <path d="M-1-10q-10 8-6 21M1-10q10 8 6 21M0-10v22" fill="none" {...thin} stroke="#98591f" />
    <path d="M-12 1q0 3 2 5" fill="none" stroke="#f1c583" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M-3 13l-1 3M0 13v3M3 13l1 3" {...thin} />
  </>
)

const potato = (
  <>
    <path d="M-16 1q-1-10 9-11 6-1 11 1 12 1 12 10 0 10-12 10-6 0-10-1-10 0-10-9z" fill="#c9a06a" {...line} />
    <path d="M-6-3q2 2 4 0M5 3q2 2 4 0M-4 5q2 1 3 0M6-4h1" fill="none" {...thin} stroke="#8a6334" strokeWidth="1.5" />
    <path d="M-11-2q1-4 5-5" fill="none" stroke="#e6c896" strokeWidth="2.4" strokeLinecap="round" />
  </>
)

const strawberry = (
  <>
    <path d="M0-9q12-4 13 5 0 9-13 18-13-9-13-18 1-9 13-5z" fill="#e23b43" {...line} />
    <path d="M-7-1v1.5M0 0v1.5M7-1v1.5M-4 5v1.5M4 5v1.5M0 9v1" stroke="#ffe08a" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M0-8l-9-2 5 5 1 3 3-3 3 3 1-3 5-5z" fill={LEAF} {...thin} />
    <path d="M0-9v-4" {...line} stroke={LEAF_DARK} strokeWidth="2.4" />
  </>
)

const mushroom = (
  <>
    <path d="M-5 0q1 7-2 14 7 4 14 0-3-7-2-14z" fill="#fff8ea" {...line} />
    <path d="M-16 1q0-16 16-16t16 16q0 3-4 3h-24q-4 0-4-3z" fill="#e3c6a0" {...line} />
    <path d="M-10-3q1-6 7-8" fill="none" stroke="#fff3df" strokeWidth="2.8" strokeLinecap="round" />
  </>
)

const daisy = (
  <>
    <path d="M7.4-4.3A4.6 4.6 0 1 1 7.4 4.3 4.6 4.6 0 1 1 0 8.5 4.6 4.6 0 1 1-7.4 4.3 4.6 4.6 0 1 1-7.4-4.3 4.6 4.6 0 1 1 0-8.5 4.6 4.6 0 1 1 7.4-4.3z" fill="#fff" {...line} />
    <circle r="4.2" fill="#f7b52c" {...thin} />
  </>
)

const tulip = <path d="M-10-9q5 1 6 5 1-6 4-9 3 3 4 9 1-4 6-5 3 19-10 20-13-1-10-20z" {...line} />

const backdrop = (
  <>
    <rect width="360" height="400" fill="#f7e6c6" />
    <rect y="336" width="360" height="64" fill="#d8cdbd" />
    <path d="M0 358h360M0 382h360M40 336v22M132 336v22M276 336v22M136 358v24M280 358v24M60 382v18M210 382v18" stroke="#c3b6a3" fill="none" />
    <path d="M0 110h360v6H0zM0 184h360v6H0zM0 258h360v6H0z" fill={WOOD} {...line} />
    <path d="M-2 330h364v8H-2z" fill={BOARD} {...line} />
    <path d="M0 46h360" stroke={INK} strokeWidth="3.5" />
    <path d="M0 0h360v30H0z" fill="#fff8ea" />
    <path d="M0 0h36v30H0zM72 0h36v30H72zM144 0h36v30h-36zM216 0h36v30h-36zM288 0h36v30h-36z" fill="#d9573f" />
    <path d="M0 28h36v4q0 9-18 9T0 32zM72 28h36v4q0 9-18 9t-18-9zM144 28h36v4q0 9-18 9t-18-9zM216 28h36v4q0 9-18 9t-18-9zM288 28h36v4q0 9-18 9t-18-9z" fill="#c04630" {...line} />
    <path d="M36 28h36v4q0 9-18 9t-18-9zM108 28h36v4q0 9-18 9t-18-9zM180 28h36v4q0 9-18 9t-18-9zM252 28h36v4q0 9-18 9t-18-9zM324 28h36v4q0 9-18 9t-18-9z" fill="#f0e2c8" {...line} />
  </>
)

export const market: Scene = {
  id: 'market',
  title: 'Λαϊκή',
  about: 'рынок',
  width: 360,
  height: 400,
  backdrop,
  order: [
    'το μήλο', 'το ψωμί', 'η ντομάτα', 'το ψάρι', 'το λουλούδι',
    'το τυρί', 'το πορτοκάλι', 'το αυγό', 'η πατάτα', 'το μέλι',
    'η μπανάνα', 'το κρεμμύδι', 'το καρπούζι', 'η ελιά', 'το αγγούρι',
    'η φράουλα', 'η πιπεριά', 'το λεμόνι', 'το μανιτάρι', 'το σταφύλι',
    'το καρότο', 'η μελιτζάνα',
  ],
  objects: [
    {
      word: 'η μπανάνα',
      box: [8, 46, 56, 61],
      hits: [[0, 42, 72, 72]],
      art: (
        <g transform="translate(36 110)">
          <path d="M4-63v10" {...line} />
          <path d="M2-52q-26 2-29 24-1 8 3 10 4 1 6-5 4-14 22-19z" fill="#f0bd2c" {...line} />
          <path d="M3-52q-20 8-18 32 1 9 6 9t5-7q0-16 14-26z" fill="#f8cf3e" {...line} />
          <path d="M5-52q-9 14-2 36 4 9 9 7t2-8q-6-14-6-31z" fill="#ffdc55" {...line} />
          <path d="M6-52q2 18 12 28 6 5 8 1t-3-8q-10-9-14-22z" fill="#f8cf3e" {...line} />
          <path d="M-1-56h11l3 8q-8 5-15 0z" fill="#a98a2c" {...line} />
        </g>
      ),
    },
    {
      word: 'το τυρί',
      box: [77, 59, 62, 51],
      hits: [[72, 42, 72, 72]],
      phrase: 1,
      art: (
        <g transform="translate(108 110)">
          <rect x="-30" y="-6" width="60" height="5" rx="2" fill="#8a5a34" {...line} />
          <path d="M-27-28 12-50q14 6 15 22z" fill="#ffe27a" {...line} />
          <path d="M-27-28h54v22h-54z" fill="#f7c53b" {...line} />
          <circle cx="-14" cy="-17" r="5" fill="#d99e1f" {...thin} />
          <circle cx="4" cy="-12" r="3.5" fill="#d99e1f" {...thin} />
          <circle cx="16" cy="-19" r="4.5" fill="#d99e1f" {...thin} />
          <ellipse cx="8" cy="-37" rx="5" ry="3" fill="#e9b93a" {...thin} />
        </g>
      ),
    },
    {
      word: 'το σταφύλι',
      box: [154, 46, 52, 62],
      hits: [[144, 42, 72, 72]],
      accept: ['το τσαμπί', 'το τσαμπί σταφύλι'],
      phrase: 1,
      art: (
        <g transform="translate(180 110)">
          <path d="M0-63v16" {...line} stroke="#6b3f22" strokeWidth="3.2" />
          <path d="M1-54q5-9 13-6 1-3 5-1 6 4 5 11-3 5-9 4-8 3-14-8z" fill={LEAF} {...line} />
          {[[-13, -43], [0, -45], [13, -42], [-18, -33], [-6, -34], [6, -34], [18, -32], [-12, -23], [0, -24], [12, -23], [-6, -14], [6, -14], [0, -10]].map(([x, y]) => (
            <g key={`${x} ${y}`}>
              <circle cx={x} cy={y} r="7" fill="#8d4f9e" {...line} />
              <path d={`M${x - 3} ${y - 1}q1-3 3-3`} fill="none" stroke="#d3a5dd" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          ))}
        </g>
      ),
    },
    {
      word: 'το ψωμί',
      box: [219, 66, 66, 44],
      hits: [[216, 42, 72, 72]],
      accept: ['το καρβέλι', 'η φραντζόλα'],
      art: (
        <g transform="translate(252 110)">
          <path d="M-31-13q0-29 31-29t31 29q0 12-9 12h-44q-9 0-9-12z" fill="#d18a43" {...line} />
          <path d="M-29-9q8 5 29 5t29-5q-1 7-7 7h-44q-6 0-7-7z" fill="#b06c2c" />
          <path d="M-22-17q0-11 13-18-1 12-13 18zM-6-15q0-13 13-21 0 14-13 21zM11-16q0-10 11-15 1 9-11 15z" fill="#f6dba8" {...thin} />
        </g>
      ),
    },
    {
      word: 'το μέλι',
      box: [302, 47, 50, 63],
      hits: [[288, 42, 72, 72]],
      accept: ['το βάζο με μέλι', 'το βάζο με το μέλι', 'το βάζο μέλι'],
      art: (
        <g transform="translate(324 110)">
          <path d="M4-36 23-58" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M4-36 23-58" stroke={WOOD} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M-16-40h32v5q5 3 5 9v19q0 6-6 6h-30q-6 0-6-6v-19q0-6 5-9z" fill="#f0a020" {...line} />
          <path d="M-18-42h36v7h-36z" fill="#fff3d0" {...line} />
          <path d="M-13-42h26q-1 3-4 3 0 14-3 14t-3-13h-10q-5 0-6-4z" fill="#f7b52c" {...thin} />
          <path d="M-8-25l6 3.5v7l-6 3.5-6-3.5v-7zM4-25l6 3.5v7l-6 3.5-6-3.5v-7z" fill="#ffd95e" {...thin} />
          <path d="M-17-26v14" stroke="#ffd58a" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ),
    },
    {
      word: 'η ντομάτα',
      box: [4, 126, 64, 58],
      hits: [[0, 114, 72, 74]],
      accept: ['η τομάτα'],
      art: (
        <g transform="translate(36 184)">
          {inside}
          {[[-10, -44], [11, -44], [-17, -27], [1, -26], [18, -27]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{tomato}</g>)}
          {crate}
        </g>
      ),
    },
    {
      word: 'το λεμόνι',
      box: [76, 126, 64, 58],
      hits: [[72, 114, 72, 74]],
      art: (
        <g transform="translate(108 184)">
          {inside}
          {[[-9, -42, -25], [12, -43, 20], [-15, -26, 12], [15, -26, -14]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>{lemon}</g>)}
          {crate}
        </g>
      ),
    },
    {
      word: 'η μελιτζάνα',
      box: [148, 120, 64, 64],
      hits: [[144, 114, 72, 74]],
      phrase: 1,
      art: (
        <g transform="translate(180 184)">
          {inside}
          {[[-15, -32, -12], [16, -32, 12], [0, -30, 0]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>{eggplant}</g>)}
          {crate}
        </g>
      ),
    },
    {
      word: 'το μήλο',
      box: [220, 120, 64, 64],
      hits: [[216, 114, 72, 74]],
      art: (
        <g transform="translate(252 184)">
          {inside}
          {[[0, -44], [-15, -27], [15, -27]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{apple}</g>)}
          {crate}
        </g>
      ),
    },
    {
      word: 'το καρότο',
      box: [290, 124, 68, 60],
      hits: [[288, 114, 72, 74]],
      phrase: 1,
      art: (
        <g transform="translate(324 184)">
          {inside}
          {[[0, -29, 0], [0, -41, -4], [0, -52, 3]].map(([x, y, a]) => <g key={y} transform={`translate(${x} ${y}) rotate(${a})`}>{carrot}</g>)}
          {crate}
        </g>
      ),
    },
    {
      word: 'η πατάτα',
      box: [4, 202, 64, 56],
      hits: [[0, 188, 72, 74]],
      phrase: 1,
      art: (
        <g transform="translate(36 258)">
          {inside}
          {[[-9, -43, -12], [12, -42, 16], [-15, -26, 8], [14, -26, -8]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>{potato}</g>)}
          {crate}
        </g>
      ),
    },
    {
      word: 'το αγγούρι',
      box: [73, 197, 68, 61],
      hits: [[72, 188, 72, 74]],
      accept: ['το αγγουράκι'],
      art: (
        <g transform="translate(108 258)">
          {inside}
          {[[-50, -4], [-38, 5], [-26, -3]].map(([y, a]) => <g key={y} transform={`translate(0 ${y}) rotate(${a})`}>{cucumber}</g>)}
          {crate}
          <circle cx="14" cy="-20" r="11" fill="#4f9a4a" {...line} />
          <circle cx="14" cy="-20" r="8.5" fill="#dcf0b4" />
          <path d="M14-25v2M14-17v2M9-20h2M17-20h2M10.5-23.5l1 1M17.5-16.5l-1-1M10.5-16.5l1-1M17.5-23.5l-1 1" stroke="#9cbf62" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ),
    },
    {
      word: 'το πορτοκάλι',
      box: [148, 198, 64, 60],
      hits: [[144, 188, 72, 74]],
      art: (
        <g transform="translate(180 258)">
          {inside}
          {[[-11, -45], [11, -45], [-17, -27], [17, -27]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{orange}</g>)}
          {crate}
          <circle cx="0" cy="-26" r="14" fill="#f7952b" {...line} />
          <circle cx="0" cy="-26" r="11" fill="#fff0cf" />
          <circle cx="0" cy="-26" r="9.5" fill="#fbad4a" />
          <path d="M0-36v20M-8.7-31l17.4 10M-8.7-21l17.4-10" stroke="#fff0cf" strokeWidth="1.8" />
        </g>
      ),
    },
    {
      word: 'η πιπεριά',
      box: [220, 197, 64, 61],
      hits: [[216, 188, 72, 74]],
      phrase: 1,
      art: (
        <g transform="translate(252 258)">
          {inside}
          <g transform="translate(-14 -37) rotate(-8)" fill="#d93a2b">{pepper}</g>
          <g transform="translate(15 -37) rotate(8)" fill="#7dbb45">{pepper}</g>
          {crate}
        </g>
      ),
    },
    {
      word: 'το κρεμμύδι',
      box: [292, 194, 64, 64],
      hits: [[288, 188, 72, 74]],
      art: (
        <g transform="translate(324 258)">
          {inside}
          {[[0, -43], [-14, -27], [14, -27]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{onion}</g>)}
          {crate}
        </g>
      ),
    },
    {
      word: 'το ψάρι',
      box: [5, 276, 128, 54],
      hits: [[0, 262, 136, 72]],
      accept: ['το ψαράκι'],
      art: (
        <g transform="translate(69 330)">
          <path d="M-58-12q-2-12 9-13 4-9 15-6 9-8 20-2 12-7 23 0 12-6 21 2 12-2 16 7 11 1 11 12z" fill="#e3f3fa" {...line} />
          <path d="M-50-18l8-4 5 6M40-22l8 3-3 6M20-27l7 4" fill="none" {...thin} stroke="#9cc6d8" />
          <path d="M-14-43q12-13 28-7l4 8z" fill="#5a87a3" {...line} />
          <path d="M34-31q12-4 20-17 6 10 2 19 4 8-1 18-10-9-21-14z" fill="#5a87a3" {...line} />
          <path d="M-52-28q15-18 42-18 28 0 48 15-1 4-3 6-19 11-45 11-28 0-42-14z" fill="#a9c6d6" {...line} />
          <path d="M-52-28q15-18 42-18 28 0 48 15-24-7-48-7-22 0-42 10z" fill="#6f9cb6" />
          <path d="M-52-28q15-18 42-18 28 0 48 15-1 4-3 6-19 11-45 11-28 0-42-14z" fill="none" {...line} />
          <path d="M-28-40q8 11 0 23" fill="none" {...line} />
          <path d="M-15-28q9-1 14 5-8 5-14 0z" fill="#5a87a3" {...thin} />
          <path d="M-10-35q3 3 0 6M2-36q3 3 0 6M14-34q3 3 0 6M6-26q3 3 0 6M18-26q2 3 0 5" fill="none" {...thin} stroke="#e9f4f8" />
          <circle cx="-38" cy="-31" r="4" fill="#fff" {...thin} />
          <circle cx="-38.5" cy="-31" r="1.9" fill={INK} />
          <path d="M-51-27l7 2" {...thin} />
          <path d="M-63-14H63l-5 11q-1 2-3 2H-55q-2 0-3-2z" fill="#8ea5b1" {...line} />
          <path d="M-54-8H40" stroke="#c3d2da" strokeWidth="2" strokeLinecap="round" />
        </g>
      ),
    },
    {
      word: 'η φράουλα',
      box: [140, 270, 64, 60],
      hits: [[136, 262, 72, 72]],
      art: (
        <g transform="translate(172 330)">
          {inside}
          {[[-12, -45], [12, -45], [-18, -29], [18, -29], [0, -30]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{strawberry}</g>)}
          {crate}
        </g>
      ),
    },
    {
      word: 'το αυγό',
      box: [212, 284, 64, 46],
      hits: [[208, 262, 74, 72]],
      accept: ['το αβγό'],
      art: (
        <g transform="translate(244 330)">
          <path d="M-28-28h56v12h-56z" fill="#6f8794" {...line} />
          {[[-20, -30, '#fff8ea'], [0, -30, '#e9b98a'], [20, -30, '#fff8ea'], [-10, -23, '#e9b98a'], [10, -23, '#fff8ea']].map(([x, y, c]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M0-14c5.5 0 9.5 9 9.5 15.5S5.5 11 0 11-9.5 8-9.5 1.5-5.5-14 0-14z" fill={String(c)} {...line} />
              <path d="M-4-2q0-4 3-6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          ))}
          <path d="M-31-18q5 5 11 0 10 11 20 0 10 11 20 0 6 5 11 0l-4 15q0 2-2 2h-50q-2 0-2-2z" fill="#93a9b5" {...line} />
          <path d="M-20-10v5M-10-10v5M0-10v5M10-10v5M20-10v5" {...thin} stroke="#6f8794" />
        </g>
      ),
    },
    {
      word: 'το καρπούζι',
      box: [6, 338, 126, 59],
      hits: [[0, 334, 136, 66]],
      art: (
        <g transform="translate(69 396)">
          <ellipse cx="-22" cy="-28" rx="39" ry="28" fill="#4b9a4f" {...line} />
          <path d="M-58-32q6-3 9 1 8-7 14-1 9-6 16 0 9-6 16 0 8-5 19 2M-54-16q8-4 13 0 9-6 15 0 9-6 15 0 9-5 22-1M-51-43q8-2 12 1 9-6 15 0 9-6 15 0 8-3 14-1" fill="none" stroke="#2c6636" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8-30h54q0 29-27 29T8-30z" fill="#4b9a4f" {...line} />
          <path d="M11-30h48q0 25-24 25T11-30z" fill="#eef5cf" />
          <path d="M14.5-30h41q0 21-20.5 21t-20.5-21z" fill="#e8474c" />
          <path d="M8-30h54" {...line} />
          <path d="M24-24v2.5M35-25v2.5M46-24v2.5M30-17v2.5M40-17v2.5" {...line} strokeWidth="2.6" />
        </g>
      ),
    },
    {
      word: 'το μανιτάρι',
      box: [140, 339, 64, 57],
      hits: [[136, 334, 72, 66]],
      art: (
        <g transform="translate(172 396)">
          {inside}
          {[[-15, -36, -8], [15, -36, 8]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>{mushroom}</g>)}
          {crate}
          <g transform="translate(0 -19)">{mushroom}</g>
        </g>
      ),
    },
    {
      word: 'η ελιά',
      box: [214, 338, 60, 58],
      hits: [[208, 334, 74, 66]],
      art: (
        <g transform="translate(244 396)">
          <ellipse cx="0" cy="-28" rx="28" ry="8" fill="#6b3f22" {...line} />
          {[[-8, -44, 1], [8, -43, 0], [-17, -36, 0], [0, -37, 1], [17, -35, 1], [-9, -28, 0], [9, -28, 0], [-22, -27, 1], [22, -26, 0], [0, -24, 1]].map(([x, y, green]) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(-15)`}>
              <ellipse rx="8" ry="6.2" fill={green ? '#a3b04a' : '#4d3a52'} {...line} />
              <path d="M-4-1q1-2 4-2.5" fill="none" stroke={green ? '#dfe6a0' : '#a08aa8'} strokeWidth="1.8" strokeLinecap="round" />
              {green ? <circle cx="5" cy="1" r="2" fill="#d9573f" /> : null}
            </g>
          ))}
          <path d="M8-49q4-8 16-7-4 8-16 7zM10-48q10-3 17 5-10 4-17-5z" fill={LEAF_DARK} {...thin} />
          <path d="M-29-26q6 6 29 6t29-6l-7 22q-1 3-4 3h-36q-3 0-4-3z" fill="#5d9bd0" {...line} />
          <path d="M-24-13q24 7 48 0" fill="none" stroke="#fff" strokeWidth="3" />
        </g>
      ),
    },
    {
      word: 'το λουλούδι',
      box: [286, 268, 70, 129],
      frames: [[286, 268, 70, 77]],
      hits: [[282, 262, 78, 138]],
      accept: ['το άνθος', 'το λουλουδάκι', 'η γλάστρα'],
      phrase: 1,
      art: (
        <g transform="translate(321 396)">
          <path d="M-6-44-20-92M-2-44-1-112M4-44 20-94M-8-44-22-66M8-44 21-68" fill="none" {...line} stroke={LEAF_DARK} strokeWidth="3" />
          <path d="M-8-46q-14-8-13-28 14 8 13 28zM8-46q14-6 13-26-14 6-13 26zM0-46q-8-14 0-32 8 18 0 32z" fill={LEAF} {...line} />
          <g transform="translate(-20 -98)" fill="#f2c14b">{tulip}</g>
          <g transform="translate(20 -100)" fill="#8f6bb3">{tulip}</g>
          <g transform="translate(-1 -112)" fill="#e2506a">{tulip}</g>
          <g transform="translate(-20 -68)">{daisy}</g>
          <g transform="translate(20 -70)">{daisy}</g>
          <g transform="translate(0 -80)">{daisy}</g>
          <path d="M-27-46h54l-6 42q0 3-3 3h-36q-3 0-3-3z" fill="#8ea5b1" {...line} />
          <path d="M-29-49h58v7h-58z" fill="#c3ced6" {...line} />
          <path d="M-17-35l3 26" stroke="#c3d2da" strokeWidth="4" strokeLinecap="round" />
        </g>
      ),
    },
  ],
}
