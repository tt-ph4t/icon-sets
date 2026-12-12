import {ResizableBox, Resizable as ResizablePrimitive} from 'react-resizable'

import {component} from '../../hocs'
import './index.css'

const minConstraints = [0, 0]

export const Resizable = Object.assign(
  component(({as: Component = ResizablePrimitive, ...props}) => (
    <Component minConstraints={minConstraints} {...props} />
  )),
  {
    Box: component(props => <Resizable as={ResizableBox} {...props} />)
  }
)
