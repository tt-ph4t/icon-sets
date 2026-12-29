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
import {EMPTY, THEME} from '../misc/constants'
import {Slot} from './slot'

const render = {
  list: <VscodeTabs />,
  panel: (
    <VscodeTabPanel
      style={{
        padding: 'calc(var(--spacing) * 2)'
      }}
    />
  ),
  tab: <VscodeTabHeader />
}

export const Tabs = Object.assign(
  component(({data = EMPTY.OBJECT, defaultValue, value, ...props}) => {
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
              Object.entries,
              map(([a, b]) => (
                <Slot
                  key={a}
                  onClickCapture={event => {
                    if (b.disabled) event.stopPropagation()
                  }}
                  style={{
                    opacity: b.disabled ? 0.5 : undefined
                  }}>
                  <TabsPrimitive.Tab
                    nativeButton={false}
                    value={a}
                    {...b}
                    render={render.tab}>
                    {a}
                  </TabsPrimitive.Tab>
                </Slot>
              ))
            )}
          </TabsPrimitive.List>
          {pipe(
            data,
            Object.entries,
            map(([a, b]) => (
              <TabsPrimitive.Panel key={a} render={render.panel} value={a}>
                {Slot.render(b.render)}
              </TabsPrimitive.Panel>
            ))
          )}
        </TabsPrimitive.Root>
      </Slot>
    )
  }),
  {
    Card: component(props => (
      <Slot
        style={{
          ...THEME.CARD_STYLE,
          padding: 'unset'
        }}>
        <Tabs {...props} />
      </Slot>
    ))
  }
)
