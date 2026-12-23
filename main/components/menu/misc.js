import {component} from '../../hocs'
import {buildContext} from '../../misc/build-context'
import {Slot} from '../slot'

export {
  isString as isGroupLabel,
  isBoolean as isSeparator
} from '@sindresorhus/is'

export const Context = buildContext()

export const ContextSlot = component(({as: Component, selector, ...props}) => {
  const {[selector]: defaultProps} = Context.useSelectValue(selector)

  return (
    <Slot {...defaultProps}>
      <Component {...props} />
    </Slot>
  )
})
