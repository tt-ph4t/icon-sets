import {VscodeButton, VscodeButtonGroup} from '@vscode-elements/react-elements'
import React from 'react'

import {component} from '../hocs'
import {Slot} from './slot'

export const Button = Object.assign(component(VscodeButton), {
  Group: Object.assign(
    component(({children, ...props}) => (
      <VscodeButtonGroup>
        {React.Children.map(children, children => (
          <Slot {...props}>{children}</Slot>
        ))}
      </VscodeButtonGroup>
    )),
    {
      Item: component(props => <Button secondary {...props} />)
    }
  )
})
