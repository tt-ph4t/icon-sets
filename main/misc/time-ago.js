import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import {flow} from 'es-toolkit/fp'

dayjs.extend(relativeTime)

const toRelativeTime = fn => flow(fn, fn => fn.fromNow())

export const timeAgo = Object.assign(toRelativeTime(dayjs), {
  unix: toRelativeTime(dayjs.unix)
})
