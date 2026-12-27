import {hash} from 'ohash'

import {useAsyncEffect} from './use-async-effect'
import {useMemo} from './use-memo'

const initialized = new Set()

export const useInitEffect = (key, fn, deps) => {
  key = useMemo(() => key ?? hash(fn), [key, fn])

  useAsyncEffect(async () => {
    if (initialized.has(key)) return

    initialized.add(key)

    await Promise.try(fn)
  }, [key, deps])
}
