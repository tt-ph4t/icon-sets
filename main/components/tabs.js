import {Tabs as TabsPrimitive} from '@base-ui/react/tabs'
import {
  VscodeTabHeader,
  VscodeTabPanel,
  VscodeTabs
} from '@vscode-elements/react-elements'
import {first} from 'es-toolkit/compat'
import {map, pipe} from 'es-toolkit/fp'

import {component} from '../hocs'
import {useState} from '../hooks/use-state'
import {useUpdateEffect} from '../hooks/use-update-effect'
import {Slot} from './slot'

const render = {
  list: <VscodeTabs />,
  panel: <VscodeTabPanel />,
  tab: <VscodeTabHeader />
}

export const Tabs = component(({data, defaultValue, value, ...props}) => {
  const [state, setState] = useState(
    () => defaultValue ?? value ?? pipe(data, Object.keys, first)
  )

  useUpdateEffect(() => {
    setState(value)
  }, [value])

  return (
    <Slot
      onValueChange={a => {
        setState(a)
      }}>
      <TabsPrimitive.Root value={state} {...props}>
        <TabsPrimitive.List
          render={render.list}
          selectedIndex={pipe(data, Object.keys, a => a.indexOf(state))}>
          {pipe(
            data,
            Object.keys,
            map(a => (
              <TabsPrimitive.Tab
                key={a}
                nativeButton={false}
                render={render.tab}
                value={a}>
                {a}
              </TabsPrimitive.Tab>
            ))
          )}
        </TabsPrimitive.List>
        {pipe(
          data,
          Object.entries,
          map(([a, b]) => (
            <TabsPrimitive.Panel key={a} render={render.panel} value={a}>
              {b}
            </TabsPrimitive.Panel>
          ))
        )}
      </TabsPrimitive.Root>
    </Slot>
  )
})
