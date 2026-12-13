import {
  HoverCardContent as HoverCardContentPrimitive,
  HoverCard as HoverCardPrimitive,
  HoverCardTrigger as HoverCardTriggerPrimitive
} from '@ui-sdk/react/hover-card'
import {
  VscodeFormContainer,
  VscodeFormGroup
} from '@vscode-elements/react-elements'

import {component} from '../hocs'
import {THEME} from '../misc/constants'
import {Slot} from './slot'

const style = (
  <style>
    {`
[data-slot='hover-card-content'][popover] {
  background: unset;
  border: unset;
  padding: unset;
}`}
  </style>
)

const contentWrapper = children => (
  <VscodeFormContainer style={THEME.CARD_STYLE}>
    <VscodeFormGroup
      style={{
        maxHeight: 'calc(var(--HEIGHT) / 1.4)',
        maxWidth: 'calc(var(--WIDTH) / 3)',
        overflow: 'auto'
      }}
      variant='settings-group'>
      {children}
    </VscodeFormGroup>
  </VscodeFormContainer>
)

export const HoverCard = Object.assign(
  component(props => (
    <HoverCard.Primitive contentWrapper={contentWrapper} {...props} />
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
        render,
        side = 'bottom',
        ...props
      }) => (
        <HoverCardPrimitive closeDelay={closeDelay} delay={delay} {...props}>
          <HoverCardTriggerPrimitive render={render}>
            {children}
          </HoverCardTriggerPrimitive>
          <HoverCardContentPrimitive align={align} side={side}>
            {state =>
              Slot.render({
                bespoke: content,
                context: {
                  state
                },
                wrapper: contentWrapper
              })
            }
          </HoverCardContentPrimitive>
          {style}
        </HoverCardPrimitive>
      )
    )
  }
)
