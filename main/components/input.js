import {Input as InputPrimitive} from '@base-ui/react'
import {useHotkey} from '@tanstack/react-hotkeys'

import {component} from '../hocs'
import {useRef} from '../hooks/use-ref'
import {useState} from '../hooks/use-state'
import {Slot} from './slot'

export const Input = component(
  ({as: Component = InputPrimitive, placeholder, ...props}) => {
    const [state, setState] = useState(true)
    const ref = useRef()

    useHotkey('Escape', () => {
      ref.current.blur()
    })

    return (
      <Slot
        onBlur={() => {
          setState(true)
        }}
        onFocus={() => {
          setState(false)
        }}
        ref={ref}>
        <Component placeholder={state ? placeholder : undefined} {...props} />
      </Slot>
    )
  }
)
