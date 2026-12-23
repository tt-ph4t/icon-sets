import {Menu as MenuPrimitive} from '@base-ui/react'
import {
  VscodeContextMenuItem,
  VscodeFormContainer,
  VscodeFormGroup,
  VscodeIcon
} from '@vscode-elements/react-elements'
import {useControllableValue} from 'ahooks'
import {filter, map, omit, pipe} from 'es-toolkit/fp'
import React from 'react'

import {component} from '../../hocs'
import {useState} from '../../hooks/use-state'
import {hasValues, isSyncFunction} from '../../misc'
import {THEME} from '../../misc/constants'
import {getId} from '../../misc/get-id'
import {Popover} from '../popover'
import {Slot} from '../slot'
import {ContextSlot, isGroupLabel, isSeparator} from './misc'

const popupRender = <VscodeFormContainer style={THEME.CARD_STYLE} />

const groupRender = (
  <VscodeFormGroup
    style={{
      maxHeight: 'calc(var(--spacing) * 120)',
      maxWidth: 'calc(var(--spacing) * 75)', // virtua ?
      overflow: 'auto',
      padding: 'unset'
    }}
    variant='settings-group'
  />
)

const Icon = component(props => (
  <Slot
    style={{
      '--top': '50%',

      left: 8,
      pointerEvents: 'none',
      position: 'absolute',
      top: 'var(--top)',
      transform: 'translateY(calc(var(--top) * -1))'
    }}>
    <VscodeIcon size={14} {...props} />
  </Slot>
))

const Item = Object.assign(
  component(
    ({
      checked,
      description,
      disabled,
      icon,
      keybinding = description,
      ...props
    }) => {
      const [selected, setSelected] = useControllableValue(props, {
        defaultValue: false,
        defaultValuePropName: 'defaultSelected',
        trigger: 'onSelectedChange',
        valuePropName: 'selected'
      })

      return (
        <div
          style={{
            position: 'relative'
          }}>
          <Slot
            onPointerEnter={() => {
              setSelected(true)
            }}
            onPointerLeave={() => {
              setSelected(false)
            }}>
            <VscodeContextMenuItem
              disabled={disabled}
              keybinding={keybinding}
              selected={selected}
              {...props}
            />
          </Slot>
          {checked && <Icon disabled={disabled} name='check' />}
          {checked ||
            (hasValues(icon) && <Icon disabled={disabled} name={icon} />)}
        </div>
      )
    }
  ),
  {
    Separator: (
      <MenuPrimitive.Separator render={<VscodeContextMenuItem separator />} />
    ),
    Submenu: component(({children, render, ...props}) => {
      const [state, setState] = useState(false)

      return (
        <Slot onOpenChange={setState}>
          <ContextSlot
            as={MenuPrimitive.SubmenuRoot}
            open={state}
            selector='RootProps'
            {...props}>
            <ContextSlot
              as={MenuPrimitive.SubmenuTrigger}
              render={render}
              selected={state}
              selector='TriggerProps'
            />
            <MenuPrimitive.Portal>
              <MenuPrimitive.Positioner>{children}</MenuPrimitive.Positioner>
            </MenuPrimitive.Portal>
          </ContextSlot>
        </Slot>
      )
    })
  }
)

const popup = menu => (
  <MenuPrimitive.Popup render={popupRender}>
    <MenuPrimitive.Group render={groupRender}>
      {pipe(
        menu,
        map(a => {
          if (isGroupLabel(a))
            return (
              <MenuPrimitive.GroupLabel
                key={a}
                render={
                  <VscodeContextMenuItem disabled label={a} selected={false} />
                }
              />
            )

          if (isSeparator(a)) {
            if (a) return Item.Separator

            return
          }

          const {menu, popover, wrapper, ...ItemProps} = a
          const item = <Item {...ItemProps} />

          return (
            <React.Fragment key={pipe(a, omit(['menu']), getId)}>
              {hasValues(menu) ? (
                <ContextSlot
                  as={Item.Submenu}
                  render={item}
                  selector='ItemProps'>
                  {popup(menu)}
                </ContextSlot>
              ) : (
                Slot.render({
                  bespoke: (
                    <ContextSlot
                      as={MenuPrimitive.Item}
                      render={item}
                      selector='ItemProps'
                    />
                  ),
                  wrapper: isSyncFunction(popover)
                    ? children => (
                        <Popover.Primitive
                          content={popover}
                          render={children}
                          side='right'
                        />
                      )
                    : wrapper
                })
              )}
            </React.Fragment>
          )
        }),
        filter(React.isValidElement)
      )}
    </MenuPrimitive.Group>
  </MenuPrimitive.Popup>
)

export default popup
