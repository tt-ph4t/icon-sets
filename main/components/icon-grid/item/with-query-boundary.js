import {Button as ButtonPrimitive} from '@base-ui/react'
import {useQueryClient} from '@tanstack/react-query'
import {map, pipe} from 'es-toolkit/fp'
import {getErrorMessage} from 'react-error-boundary'

import {component} from '../../../hocs'
import {useIconQuery} from '../../../hooks/use-icon-query'
import {useMemo} from '../../../hooks/use-memo'
import {useRemount} from '../../../hooks/use-remount'
import {QUERY_CLIENT_MENU, THEME} from '../../../misc/constants'
import {stringToIcon} from '../../../misc/string-to-icon'
import {Menu} from '../../menu'
import {Slot} from '../../slot'
import Context from './context'

const Fallback = component(({children, ...props}) => (
  <Slot
    style={{
      userSelect: 'none'
    }}>
    <ButtonPrimitive nativeButton={false} render={<span />} {...props}>
      {children.slice(0, 3)}
    </ButtonPrimitive>
  </Slot>
))

export default Component =>
  useRemount.with(
    component(({iconId, index, [useRemount.key]: remount}) => {
      const {icon} = stringToIcon(iconId)
      const queryClient = useQueryClient()
      const iconQuery = useIconQuery(iconId)

      const menu = useMemo(
        () =>
          pipe(
            QUERY_CLIENT_MENU,
            Object.entries,
            map(([a, b]) => ({
              label: b,
              onClick: async () => {
                await queryClient[a]({
                  exact: true,
                  queryKey: [iconId]
                })
              }
            }))
          ),
        [iconId]
      )

      const fallbackMenu = useMemo(
        () => [remount.menu, 'Query', ...menu],
        [remount.menu, menu]
      )

      if (iconQuery.isLoading)
        return (
          <Menu data={fallbackMenu} render={<Fallback>{icon.name}</Fallback>} />
        )

      if (iconQuery.isError)
        return (
          <Menu
            data={fallbackMenu}
            render={
              <Fallback
                onClick={() => {
                  prompt('Error', getErrorMessage(iconQuery.error))
                }}
                style={{
                  color: THEME.COLORS.ERROR
                }}>
                {icon.name}
              </Fallback>
            }
          />
        )

      return (
        <Context iconId={iconId} index={index}>
          <Component
            menu={[
              'Query',
              ...menu,
              {
                separator: true
              },
              remount.menu
            ]}
          />
        </Context>
      )
    })
  )
