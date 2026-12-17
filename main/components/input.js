import {useHotkey} from '@tanstack/react-hotkeys'
import {VscodeTextfield} from '@vscode-elements/react-elements'

import {component} from '../hocs'
import {useRef} from '../hooks/use-ref'
import {Slot} from './slot'

export const Input = Object.assign(
  component(({as: Component, placeholder, ...props}) => {
    const ref = useRef()

    useHotkey('Escape', () => {
      ref.current.blur()
    })

    return (
      <Slot
        onBlur={() => {
          ref.current.placeholder = placeholder
        }}
        onFocus={() => {
          ref.current.placeholder = undefined
        }}
        ref={ref}>
        <Component placeholder={placeholder} {...props} />
      </Slot>
    )
  }),
  {
    Textfield: component(props => <Input as={VscodeTextfield} {...props} />)
  }
)
