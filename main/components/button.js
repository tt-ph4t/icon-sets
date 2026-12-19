import {isPlainObject} from '@sindresorhus/is'
import {VscodeButton, VscodeButtonGroup} from '@vscode-elements/react-elements'
import {castArray} from 'es-toolkit/compat'
import {filter, map, pipe} from 'es-toolkit/fp'

import {component} from '../hocs'
import {getId} from '../misc/get-id'
import {Menu} from './menu'
import {Slot} from './slot'

export const Button = Object.assign(component(VscodeButton), {
  Group: component(({data, ...SlotProps}) => (
    <VscodeButtonGroup>
      {pipe(
        data,
        castArray,
        filter(isPlainObject),
        map(({menu, ...props}) => (
          <Menu
            data={menu}
            key={getId(menu, props)}
            render={
              <Slot {...SlotProps}>
                <Button secondary {...props} />
              </Slot>
            }
          />
        ))
      )}
    </VscodeButtonGroup>
  ))
})
