import {File as PierreFile} from '@pierre/diffs/react'
import {VscodeToolbarContainer} from '@vscode-elements/react-elements'
import {castArray} from 'es-toolkit/compat'
import {map, omit, pipe, sample} from 'es-toolkit/fp'
import mime from 'mime'

import {component} from '../hocs'
import {useMemo} from '../hooks/use-memo'
import {fileSaver} from '../misc'
import {THEME} from '../misc/constants'
import {prettyBytes} from '../misc/pretty-bytes'
import {withImmerAtom} from '../misc/with-immer-atom'
import {Clipboard} from './clipboard'
import {Menu} from './menu'
import {Slot} from './slot'
import {useTheme} from './theme'
import {ToolbarButton} from './toolbar-button'

const style = pipe(THEME.CARD_STYLE, omit(['backgroundColor']), a => ({
  ...a,
  maxHeight: 300,
  maxWidth: 450,
  overflow: 'auto'
}))

const themes =
  // https://github.com/pierrecomputer/pierre/tree/abea4fe5a7f47bb63c65eaf8e83e98f22fb3aa45/packages/theming/src/collections
  {
    Ayu: {
      dark: 'ayu-dark',
      light: 'ayu-light'
    },
    Everforest: {
      dark: 'everforest-dark',
      light: 'everforest-light'
    },
    Pierre: {
      dark: 'pierre-dark',
      light: 'pierre-light'
    },
    'Pierre Protanopia & Deuteranopia': {
      dark: 'pierre-dark-protanopia-deuteranopia',
      light: 'pierre-light-protanopia-deuteranopia'
    },
    'Pierre Soft': {
      dark: 'pierre-dark-soft',
      light: 'pierre-light-soft'
    },
    'Pierre Tritanopia': {
      dark: 'pierre-dark-tritanopia',
      light: 'pierre-light-tritanopia'
    },
    'Pierre Vibrant': {
      dark: 'pierre-dark-vibrant',
      light: 'pierre-light-vibrant'
    },
    Vitesse: {
      dark: 'vitesse-dark',
      light: 'vitesse-light'
    }
  }

const useStore = withImmerAtom({
  theme: pipe(
    themes,
    Object.keys,
    sample(),
    () => 'Pierre' // ?
  )
})

const Theme = component(props => {
  const store = useStore()
  const {theme} = store.useSelectValue('theme')

  return (
    <Menu
      data={pipe(
        themes,
        Object.keys,
        map(a => ({
          checked: a === theme,
          label: a,
          onClick: () => {
            store.set(({draft}) => {
              draft.theme = a
            })
          }
        }))
      )}
      render={<ToolbarButton icon='wand' {...props} />}
    />
  )
})

const StyledPierreFile = component(props => {
  const theme = useTheme()
  const {theme: themeName} = useStore().useSelectValue('theme')

  return (
    <Slot style={style}>
      <PierreFile
        options={{
          disableFileHeader: true,
          theme: themes[themeName],
          themeType: theme.isDark ? 'dark' : 'light'
        }}
        {...props}
      />
    </Slot>
  )
})

export const File = component(({contents, name, ...props}) => {
  const blob = useMemo(
    () =>
      pipe(
        contents,
        castArray,
        a =>
          new Blob(a, {
            type: mime.getType(name)
          })
      ),
    [contents]
  )

  return (
    <div
      style={{
        position: 'relative',
        width: 'fit-content'
      }}>
      <StyledPierreFile
        file={{
          contents,
          name,
          ...props
        }}
      />
      <div
        style={{
          display: 'flex',
          insetInline: 0,
          justifyContent: 'space-between',
          position: 'absolute',
          top: 0
        }}>
        <VscodeToolbarContainer>
          <Clipboard value={contents} />
          <ToolbarButton
            icon='download'
            onClick={async () => {
              await fileSaver(blob, name)
            }}>
            {prettyBytes(blob)}
          </ToolbarButton>
        </VscodeToolbarContainer>
        <Theme disabled />
      </div>
    </div>
  )
})
