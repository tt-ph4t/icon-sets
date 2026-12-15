import {useHotkey} from '@tanstack/react-hotkeys'
import {
  VscodeTextarea,
  VscodeTextfield,
  VscodeToolbarContainer
} from '@vscode-elements/react-elements'

import {component} from '../hocs'
import {useRef} from '../hooks/use-ref'
import {Clipboard} from './clipboard'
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
    Textarea: component(({value = null, ...props}) => (
      <div
        style={{
          position: 'relative',
          width: 'fit-content'
        }}>
        <Input as={VscodeTextarea} value={value} {...props} />
        <VscodeToolbarContainer
          style={{
            position: 'absolute',
            right: 0,
            top: 0
          }}>
          <Clipboard
            value={value} // ?
          />
        </VscodeToolbarContainer>
      </div>
    )),
    Textfield: component(props => <Input as={VscodeTextfield} {...props} />)
  }
)
