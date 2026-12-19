import {VscodeProgressBar} from '@vscode-elements/react-elements'

import {component} from '../hocs'
import {THEME} from '../misc/constants'
import {Slot} from './slot'

const style = {
  '--vscode-progressBar-background': `color-mix(${THEME.COLORS.FOREGROUND} 30%, transparent)`
}

export const ProgressBar = component(props => (
  <Slot style={style}>
    <VscodeProgressBar {...props} />
  </Slot>
))
