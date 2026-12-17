import {Menu as MenuPrimitive} from '@base-ui/react'
import {isFalsy, isPlainObject} from '@sindresorhus/is'
import {useBatchedCallback} from '@tanstack/react-pacer'
import {castArray} from 'es-toolkit/compat'
import {filter, last, map, pipe} from 'es-toolkit/fp'

import {component} from '../../hocs'
import {useMemo} from '../../hooks/use-memo'
import {useState} from '../../hooks/use-state'
import {hasValues} from '../../misc'
import {EMPTY} from '../../misc/constants'
import {Slot} from '../slot'
import {Context, ContextSlot, isGroupLabel} from './misc'
import popup from './popup'

const normalizeData = data =>
  pipe(
    data,
    castArray,
    filter(value => isPlainObject(value) || isGroupLabel(value)),
    map(value => {
      if (isGroupLabel(value)) return value

      const {menu, ...data} = value

      if (isFalsy(data.selected)) delete data.selected

      return {
        menu: normalizeData(menu),
        ...data
      }
    })
  )

export const Menu = component(
  ({
    align = 'start',
    children,
    closeDelay = 0,
    closeOnClick = false,
    closeParentOnEsc = true,
    data = EMPTY.ARRAY,
    delay = 0,
    openOnHover = true, // ?
    render,
    side = 'bottom',
    ...props
  }) => {
    const menu = useMemo(() => normalizeData(data), [data])
    const [state, setState] = useState(false)

    const batchedSetState = useBatchedCallback(items => {
      pipe(items, last(), setState)
    })

    return (
      <Context
        ItemProps={{
          closeOnClick
        }}
        RootProps={{
          closeParentOnEsc
        }}
        TriggerProps={{
          closeDelay,
          delay
        }}>
        <ContextSlot
          as={MenuPrimitive.Root}
          onOpenChange={setState}
          open={state}
          selector='RootProps'
          {...props}>
          <ContextSlot
            as={MenuPrimitive.Trigger}
            nativeButton={false}
            onClick={() => {
              setState(state => !state) // ?
            }}
            onPointerEnter={() => {
              setState(true)
            }}
            onPointerLeave={() => {
              batchedSetState(false)
            }}
            render={render}
            selector='TriggerProps'>
            {children}
          </ContextSlot>
          {hasValues(menu) && (
            <MenuPrimitive.Portal>
              <Slot
                onPointerEnter={() => {
                  batchedSetState(true)
                }}
                onPointerLeave={() => {
                  batchedSetState(false)
                }}>
                <MenuPrimitive.Positioner align={align} side={side}>
                  {popup(menu)}
                </MenuPrimitive.Positioner>
              </Slot>
            </MenuPrimitive.Portal>
          )}
        </ContextSlot>
      </Context>
    )
  }
)
