const target = '_blank'

// https://github.com/SukkaW/foxact/tree/fa374ffa73baa93eab8228b3c59ec555ba2ea27c/packages/foxact/src/open-new-tab
export const openInNewTab = Object.assign(
  url => {
    url = new URL(url)

    try {
      const a = document.createElement('a')

      a.href = url
      a.target = target
      a.rel = 'noopener noreferrer'

      document.body.append(a)
      a.click()

      queueMicrotask(() => {
        a.remove()
      })
    } catch {
      prompt(undefined, url.href)
    }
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
