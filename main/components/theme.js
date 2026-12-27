import {isEqual} from '@ver0/deep-equal'
import {useEventListener} from 'ahooks'
import Cycled from 'cycled'
import {noop} from 'es-toolkit'
import {map, pipe} from 'es-toolkit/fp'

import {component} from '../hocs'
import {useInitEffect} from '../hooks/use-init-effect'
import {useRef} from '../hooks/use-ref'
import {EMPTY} from '../misc/constants'
import {withImmerAtom} from '../misc/with-immer-atom'
import {Slot} from './slot'

const changeEvent = new Event('change')

const useStore = withImmerAtom({
  id: '',
  ids: EMPTY.ARRAY,
  set: noop
})

const cycled = new Cycled(useStore.initial.ids)

const initialTheme = {
  dark: {
    label: 'Dark',
    value: 'dark-v2'
  },
  light: {
    label: 'Light',
    value: 'light-v2'
  }
}

const DevToolbar = component(props => {
  const ref = useRef()
  const selectorElementRef = useRef()
  const store = useStore()
  const {ids} = store.useSelectValue('ids')

  useInitEffect('theme?', () => {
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
        () => Object.values(initialTheme)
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
  })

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

export const ThemeInit = component(props => {
  const theme = useTheme()

  useInitEffect('theme init', () => {
    theme.set(initialTheme[theme.colorMode].value) // ?
  })

  return (
    <Slot
      style={{
        display: 'none'
      }}>
      <DevToolbar {...props} />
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
