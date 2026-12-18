import {isPrimitive} from '@sindresorhus/is'
import {join, map, pipe} from 'es-toolkit/fp'
import {hash} from 'ohash'

import {ID_SEPARATOR} from './constants'

export const getId = (...values) =>
  pipe(
    values,
    map(value => (isPrimitive(value) ? String : hash)(value)),
    join(ID_SEPARATOR)
  )
