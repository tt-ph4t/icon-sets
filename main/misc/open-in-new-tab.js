import {isNull} from '@sindresorhus/is'
import {isSafari} from 'foxact/is-safari'

const target = '_blank'

// https://github.com/SukkaW/foxact/tree/master/packages/foxact/src/open-new-tab
export const openInNewTab = Object.assign(
  url => {
    url = new URL(url)

    if (globalThis.window === undefined) return

    if (isSafari()) {
      const _window = window.open(url, target)

      if (isNull(_window)) {
        prompt(undefined, url.href)

        return
      }

      return _window
    }

    const a = document.createElement('a')

    a.href = url
    a.target = target
    a.rel = 'noopener noreferrer'

    document.body.append(a)
    a.click()

    queueMicrotask(() => {
      a.remove()
    })
  },
  {
    objectURL: (...args) => {
      const url = URL.createObjectURL(...args)

      openInNewTab(url)

      queueMicrotask(() => {
        URL.revokeObjectURL(url)
      })
    }
  }
)
