import {useQuery, useQueryClient} from '@tanstack/react-query'
import {useDocumentVisibility, useNetwork, useRafInterval} from 'ahooks'
import {
  cancelIdleCallback,
  requestIdleCallback
} from 'foxact/request-idle-callback'

import {component} from '../../hocs'
import {useIsQueryBusy} from '../../hooks/use-is-query-busy'
import {useRef} from '../../hooks/use-ref'
import {hasValues} from '../../misc'
import {DEFAULT_QUERY_OPTIONS} from '../../misc/constants'
import {getQueryOptions} from '../../misc/get-query-options'
import {withImmerAtom} from '../../misc/with-immer-atom'

const queryOptions = {
  ...DEFAULT_QUERY_OPTIONS,
  select: Object.values
}

const useStore = withImmerAtom({
  batchSize: 100,
  done: false,
  enabled: true,
  interval: 2000
})

const useCanPrefetch = () => {
  const network = useNetwork()
  const documentVisibility = useDocumentVisibility()
  const isQueryBusy = useIsQueryBusy()

  return documentVisibility !== 'hidden' && network.online && !isQueryBusy
}

const defaultRef = () => 0

const PrefetchIcons = component(({enabled}) => {
  const ref1 = useRef(defaultRef)
  const ref2 = useRef(defaultRef)
  const store = useStore()
  const queryClient = useQueryClient()
  const query = useQuery(queryOptions)
  const state = store.useSelectValue('batchSize', 'interval')

  useRafInterval(() => {
    const idleCallbackId = requestIdleCallback(() => {
      if (enabled) {
        const queryOptionsList = new Set()

        while (queryOptionsList.size < state.batchSize) {
          const iconSet = query.data[ref1.current]

          if (hasValues(iconSet)) {
            const icon = iconSet.icons[ref2.current]

            if (hasValues(icon)) {
              queryOptionsList.add(getQueryOptions.icon(iconSet.prefix, icon))

              ref2.current++
            } else {
              ref1.current++
              ref2.current = 0
            }
          } else {
            store.set(({draft}) => {
              draft.done = true
            })

            break
          }
        }

        for (const queryOptions of queryOptionsList)
          // no-await
          queryClient.query({
            ...queryOptions,
            gcTime: 0
          })
      }
    })

    return () => {
      cancelIdleCallback(idleCallbackId)
    }
  }, state.interval)
})

export default component(() => {
  const state = useStore().useSelectValue('done', 'enabled')
  const canPrefetch = useCanPrefetch()

  return state.done || <PrefetchIcons enabled={state.enabled && canPrefetch} />
})
