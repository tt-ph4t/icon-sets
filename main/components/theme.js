import {isEqual} from '@ver0/deep-equal'
import {useEventListener} from 'ahooks'
import Cycled from 'cycled'
import {asyncNoop} from 'es-toolkit'
import {map, pipe} from 'es-toolkit/fp'

import {component} from '../hocs'
import {useOnceEffect} from '../hooks/use-once-effect'
import {useRef} from '../hooks/use-ref'
import {EMPTY} from '../misc/constants'
import {withImmerAtom} from '../misc/with-immer-atom'
import {Slot} from './slot'

const changeEvent = new Event('change')

const useStore = withImmerAtom({
  id: '',
  ids: EMPTY.ARRAY,
  set: asyncNoop
})

const cycled = new Cycled(useStore.initial.ids)

const DevToolbar = component(props => {
  const ref = useRef()
  const selectorElementRef = useRef()
  const store = useStore()
  const {ids} = store.useSelectValue('ids')

  useOnceEffect(() => {
    if (isEqual(ids, useStore.initial.ids)) {
      const selectorElement = ref.current.shadowRoot
        .querySelector('vscode-theme-selector')
        .shadowRoot.querySelector('#theme-selector')

      selectorElementRef.current = selectorElement

      const ids = pipe(
        selectorElement.options,
        map(option => ({
          label: option.textContent,
          value: option.value
        })),
        () => [
          {
            label: 'Light',
            value: 'light-v2'
          },
          {
            label: 'Dark',
            value: 'dark-v2'
          }
        ]
      )

      cycled.push(...ids)
      cycled.index = ids.findIndex(id => id.value === selectorElement.value)

      store.set(({draft}) => {
        draft.id = selectorElement.value
        draft.ids = ids

        draft.set = id => {
          selectorElement.value = id

          selectorElement.dispatchEvent(changeEvent)
        }
      })
    }
  }, EMPTY.ARRAY)

  useEventListener(
    changeEvent.type,
    () => {
      cycled.index = ids.findIndex(
        id => id.value === selectorElementRef.current.value
      )

      store.set(({draft}) => {
        draft.id = selectorElementRef.current.value
      })
    },
    {
      target: selectorElementRef
    }
  )

  return (
    <Slot ref={ref}>
      <vscode-dev-toolbar {...props} />
    </Slot>
  )
})

export const useTheme = () => {
  const state = useStore().useValue()
  const isDark = state.id.includes('dark')

  return {
    ...state,
    colorMode: isDark ? 'dark' : 'light',
    cycled,
    isDark
  }
}

export const withThemeProvider = Component =>
  component(props => (
    <>
      <Component {...props} />
      <DevToolbar
        style={{
          display: 'none'
        }}
      />
    </>
  ))
