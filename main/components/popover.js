import {Popover as PopoverPrimitive} from '@base-ui/react'
import {
  VscodeFormContainer,
  VscodeFormGroup
} from '@vscode-elements/react-elements'

import {component} from '../hocs'
import {THEME} from '../misc/constants'
import {Slot} from './slot'

const contentWrapper = children => (
  <VscodeFormContainer style={THEME.CARD_STYLE}>
    <VscodeFormGroup
      style={{
        maxHeight: 'calc(var(--available-height) / 1.4)',
        maxWidth: 'calc(var(--available-width) / 3)',
        overflow: 'auto'
      }}
      variant='settings-group'>
      {children}
    </VscodeFormGroup>
  </VscodeFormContainer>
)

export const Popover = Object.assign(
  component(props => (
    <Popover.Primitive contentWrapper={contentWrapper} {...props} />
  )),
  {
    Primitive: component(
      ({
        align = 'start',
        children,
        closeDelay = 0,
        content,
        contentWrapper,
        delay = 0,
        openOnHover = true,
        render,
        side = 'bottom',
        ...props
      }) => (
        <PopoverPrimitive.Root {...props}>
          <PopoverPrimitive.Trigger
            closeDelay={closeDelay}
            delay={delay}
            nativeButton={false}
            openOnHover={openOnHover}
            render={render}>
            {children}
          </PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Positioner align={align} side={side}>
              <PopoverPrimitive.Popup>
                {Slot.render({
                  bespoke: content,
                  wrapper: contentWrapper
                })}
              </PopoverPrimitive.Popup>
            </PopoverPrimitive.Positioner>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
      )
    )
  }
)
