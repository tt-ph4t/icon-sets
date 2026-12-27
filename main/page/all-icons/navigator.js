import {useHotkey} from '@tanstack/react-hotkeys'
import {useQuery} from '@tanstack/react-query'
import Cycled from 'cycled'
import {pipe} from 'es-toolkit/fp'

import {Button} from '../../components/button'
import {Menu} from '../../components/menu'
import {component} from '../../hocs'
import {useCallback} from '../../hooks/use-callback'
import {useIconSetMenuQuery} from '../../hooks/use-icon-set-menu-query'
import {DEFAULT_QUERY_OPTIONS, EMPTY} from '../../misc/constants'
import {useStore} from './misc'

const cycled = new Cycled(EMPTY.ARRAY)

const Select = Object.assign(
  component(props => {
    const store = useStore()
    const query = useQuery(Select.queryOptions)

    const {selectedIconSetPrefixes} = store.useSelectValue(
      'selectedIconSetPrefixes'
    )

    const iconSetMenuQuery = useIconSetMenuQuery(iconSet => {
      const checked =
        selectedIconSetPrefixes.length === 1 &&
        iconSet.prefix === selectedIconSetPrefixes[0]

      return {
        checked,
        onClick: () => {
          store.set(({draft}) => {
            draft.selectedIconSetPrefixes = checked
              ? query.data
              : [iconSet.prefix]
          })
        }
      }
    })

    return (
      <Menu
        data={iconSetMenuQuery.data}
        render={<Button.Group.Item icon='list-selection' {...props} />}
      />
    )
  }),
  {
    queryOptions: {
      ...DEFAULT_QUERY_OPTIONS,
      select: Object.keys
    }
  }
)

const InitCycled = Object.assign(
  component(() => {
    useQuery(InitCycled.queryOptions)
  }),
  {
    queryOptions: {
      ...DEFAULT_QUERY_OPTIONS,
      select: iconSets => {
        if (cycled.length === 0)
          pipe(iconSets, Object.keys, a => {
            cycled.push(...a)
          })
      }
    }
  }
)

export default component(props => {
  const store = useStore()

  const {selectedIconSetPrefixes} = store.useSelectValue(
    'selectedIconSetPrefixes'
  )

  const step = useCallback((steps = 0) => {
    cycled.index =
      selectedIconSetPrefixes.length === 1
        ? cycled.indexOf(selectedIconSetPrefixes[0]) + steps
        : 0

    store.set(({draft}) => {
      draft.selectedIconSetPrefixes = [cycled.current()]
    })
  })

  const next = useCallback(() => {
    step(1)
  })

  const previous = useCallback(() => {
    step(-1)
  })

  useHotkey('ArrowRight', next)
  useHotkey('ArrowLeft', previous)

  return (
    <>
      <InitCycled />
      <Button.Group {...props}>
        <Button.Group.Item icon='chevron-left' onClick={previous} />
        <Button.Group.Item icon='chevron-right' onClick={next} />
        <Select />
      </Button.Group>
    </>
  )
})
