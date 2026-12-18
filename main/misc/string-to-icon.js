import {stringToIcon as _stringToIcon} from '@iconify/utils'
import {identity} from 'es-toolkit'

import {cache} from './cache'
import {ICON_CACHE} from './constants'
import {trigger} from './trigger'

export const stringToIcon = cache(
  iconId => ({
    icon: _stringToIcon(iconId, true) ?? trigger.error()
  }),
  {
    getCacheKey: identity,
    max: ICON_CACHE.max
  }
)
