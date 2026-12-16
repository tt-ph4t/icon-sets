import {File as PierreFile} from '@pierre/diffs/react'
import {omit, pipe} from 'es-toolkit/fp'

import {component} from '../hocs'
import {THEME} from '../misc/constants'
import {Slot} from './slot'
import {useTheme} from './theme'

const style = pipe(THEME.CARD_STYLE, omit(['backgroundColor']), a => ({
  ...a,
  maxWidth: 350
}))

export const File = component(props => {
  const theme = useTheme()

  return (
    <Slot style={style}>
      <PierreFile
        options={{
          disableFileHeader: true,
          theme: theme.isDark ? 'dark-plus' : 'light-plus'
        }}
        {...props}
      />
    </Slot>
  )
})
