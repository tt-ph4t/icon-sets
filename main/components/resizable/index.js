import {ResizableBox, Resizable as ResizablePrimitive} from 'react-resizable'

import {component} from '../../hocs'
import './index.css'

const minConstraints = [0, 0]

const withDefaultProps = Component =>
  component(props => <Component minConstraints={minConstraints} {...props} />)

export const Resizable = Object.assign(withDefaultProps(ResizablePrimitive), {
  Box: withDefaultProps(ResizableBox)
})
