import {isPlainObject} from '@sindresorhus/is'
import {identity, noop} from 'es-toolkit'
import {Slot as SlotPrimitive} from 'radix-ui'
import {renderSlot} from 'render-slot'

import {component} from '../hocs'
import {isSyncFunction} from '../misc'

export const Slot = Object.assign(
  // mergeProps
  // on*, style, className, ref, aria-describedby
  component(SlotPrimitive.Root),
  {
    render: value => {
      if (isPlainObject(value)) {
        const {context, options, wrapper = identity, ...props} = value

        return renderSlot({
          context: {
            context
          },
          options: {
            // passContextToDefault: true,
            ...options
          },
          wrapper,
          ...props,
          default: props.default ?? noop
        })
      }

      if (isSyncFunction(value)) return renderSlot(value)
    }
  }
)
