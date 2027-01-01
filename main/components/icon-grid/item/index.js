import {isEqual} from '@ver0/deep-equal'
import {VscodeIcon} from '@vscode-elements/react-elements'
import React from 'react'

import {component} from '../../../hocs'
import {useCustomizedIcons} from '../../../hooks/use-customized-icons'
import {useFavoritedIcons} from '../../../hooks/use-favorited-icons'
import {useIconQuery} from '../../../hooks/use-icon-query'
import {useRemount} from '../../../hooks/use-remount'
import {hasValues} from '../../../misc'
import {buildIcon} from '../../../misc/build-icon'
import {DEFAULT_ICON_CUSTOMISATIONS, THEME} from '../../../misc/constants'
import {Slot} from '../../slot'
import Context from './context'
import withMenu from './with-menu'
import withQueryBoundary from './with-query-boundary'

const Badge = Object.assign(
  component(({color, ...props}) => (
    <Slot
      style={
        hasValues(color) && {
          '--vscode-icon-foreground': color
        }
      }>
      <VscodeIcon name='circle-filled' size={13} {...props} />
    </Slot>
  )),
  {
    Customized: component(props => {
      const {iconId} = Context.useSelectValue('iconId')
      const {iconCustomisations} = useCustomizedIcons.useSelect(iconId)
      const customizedIcons = useCustomizedIcons()

      return (
        isEqual(DEFAULT_ICON_CUSTOMISATIONS, iconCustomisations) || (
          <Slot
            onClick={() => {
              customizedIcons.delete(iconId)
            }}>
            <Badge color={THEME.COLORS.PRIMARY} {...props} />
          </Slot>
        )
      )
    }),
    Favorited: component(props => {
      const {iconId} = Context.useSelectValue('iconId')
      const favoritedIcons = useFavoritedIcons()

      return (
        favoritedIcons.has(iconId) && (
          <Slot
            onClick={() => {
              favoritedIcons.delete(iconId)
            }}>
            <Badge color={THEME.COLORS.WARNING} {...props} />
          </Slot>
        )
      )
    })
  }
)

const SVG = Object.assign(
  useRemount.with(
    component(
      ({
        size = 'calc(var(--spacing) * 12)',
        [useRemount.key]: remount,
        ...props
      }) => {
        const {iconId} = Context.useSelectValue('iconId')
        const iconQuery = useIconQuery(iconId, SVG.queryOptions)

        return (
          <Slot onDoubleClick={remount}>
            {React.cloneElement(
              iconQuery.data,
              {
                height: size,
                width: size,
                ...props
              },
              <>
                <title>{iconId}</title>
                {iconQuery.data.props.children}
              </>
            )}
          </Slot>
        )
      }
    )
  ),
  {
    queryOptions: {
      select: icon => icon[buildIcon.key].to.react
    }
  }
)

export default useRemount.with(
  withQueryBoundary(
    withMenu(
      component(props => (
        <>
          <SVG {...props} />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              position: 'absolute',
              right: 0,
              top: 0
            }}>
            <Badge.Favorited />
            <Badge.Customized />
          </div>
        </>
      ))
    )
  )
)
