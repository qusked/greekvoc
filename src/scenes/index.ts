import type { Scene } from '../lib/scenes'
import { bathroom } from './bathroom'
import { beach } from './beach'
import { bedroom } from './bedroom'
import { body } from './body'
import { classroom } from './classroom'
import { clothes } from './clothes'
import { kitchen } from './kitchen'
import { livingRoom } from './living-room'
import { market } from './market'
import { street } from './street'
import { village } from './village'

export const SCENES: readonly Scene[] = [kitchen, livingRoom, bedroom, bathroom, clothes, body, street, market, beach, village, classroom]
