import type { ReactNode } from 'react'
import type { Box, Scene, SceneObject } from '../lib/scenes'
import { speak, useCanSpeak } from '../lib/speech'

export type Mark = 'on' | 'ok' | 'bad'

const viewBox = (b: Box) => b.join(' ')

interface Props {
  scene: Scene
  /** frames around objects */
  marks?: Partial<Record<string, Mark>>
  /** show only this part */
  view?: Box
  /** what an object is called for a screen reader; without it the picture cannot be tapped */
  label?: (o: SceneObject) => string
  onTap?: (o: SceneObject) => void
}

export function Picture({ scene, marks = {}, view, label, onTap }: Props) {
  const frames = scene.objects.filter((o) => marks[o.word])
  return (
    <svg className="picture" viewBox={viewBox(view ?? [0, 0, scene.width, scene.height])} role={onTap ? 'group' : 'img'} aria-label={onTap ? scene.title : 'Εικόνα'}>
      {scene.backdrop}
      {scene.objects.map((o) => (
        <g
          key={o.word}
          {...(onTap && {
            role: 'button',
            tabIndex: 0,
            'aria-label': label?.(o),
            'data-word': o.word,
            onClick: () => onTap(o),
            onKeyDown: (e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return
              e.preventDefault()
              onTap(o)
            },
          })}
        >
          {o.art}
          {onTap && o.hits.map(([x, y, width, height], i) => <rect key={i} x={x} y={y} width={width} height={height} fill="transparent" />)}
        </g>
      ))}
      {frames.flatMap((o) =>
        (o.frames ?? [o.box]).map(([x, y, w, h], i) => {
          const at = { x: x - 4, y: y - 4, width: w + 8, height: h + 8, rx: 9 }
          return (
            <g key={o.word + i}>
              <rect className="frame halo" {...at} />
              <rect className={`frame ${marks[o.word]}`} {...at} />
            </g>
          )
        }),
      )}
    </svg>
  )
}

/** One object without its surroundings, so that its place in the picture does not give the name away. */
export function Alone({ object: { art, box } }: { object: SceneObject }) {
  const [x, y, w, h] = box
  return (
    <svg className="picture alone" viewBox={`${x - 5} ${y - 5} ${w + 10} ${h + 10}`} role="img" aria-label="Εικόνα">
      {art}
    </svg>
  )
}

export function Speak({ text }: { text: string }) {
  if (!useCanSpeak()) return null
  return (
    <button className="speak" type="button" aria-label="Άκουσε" onClick={() => speak(text)}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Zm11.5-1a5 5 0 0 1 0 7m2.5-9.5a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

/** Article and noun as one unit, the article coloured by gender. */
export function Name({ word, children }: { word: string; children?: ReactNode }) {
  const [article, ...noun] = word.split(' ')
  const gender = article === 'ο' ? 'm' : article === 'η' ? 'f' : 'n'
  return (
    <p className="object-name" lang="el">
      <span>
        <b className={`g-${gender}`}>{article}</b> {noun.join(' ')}
      </span>
      <Speak text={word} />
      {children}
    </p>
  )
}
