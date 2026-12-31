import {TanStackDevtools} from '@tanstack/react-devtools'
import {hotkeysDevtoolsPlugin} from '@tanstack/react-hotkeys-devtools'
import {pacerDevtoolsPlugin} from '@tanstack/react-pacer-devtools'
import {ReactQueryDevtoolsPanel} from '@tanstack/react-query-devtools/build/modern/production.js'

import {component} from '../hocs'
import {useSettings} from '../hooks/use-settings'
import {QUERY_CLIENT} from '../misc/constants'
import {Slot} from './slot'
import {ToolbarButton} from './toolbar-button'

const TanStackDevtoolsProps = {
  plugins: [
    {
      name: 'TanStack Query',
      render: <ReactQueryDevtoolsPanel client={QUERY_CLIENT} />
    },
    pacerDevtoolsPlugin(),
    hotkeysDevtoolsPlugin()
  ]
}

export const Devtools = Object.assign(
  component(() => {
    const {isDev} = useSettings().useSelectValue('isDev')

    if (isDev)
      return (
        <TanStackDevtools
          config={{
            triggerMode: 'fixed'
          }}
          {...TanStackDevtoolsProps}
        />
      )
  }),
  {
    Toggle: component(props => {
      const settings = useSettings()
      const {isDev} = settings.useSelectValue('isDev')

      return (
        <Slot
          onClick={() => {
            settings.toggle('isDev')
          }}>
          <ToolbarButton checked={isDev} controlled icon='code' {...props} />
        </Slot>
      )
    })
  }
)
