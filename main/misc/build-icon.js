import {
  getIconCSS,
  iconToHTML,
  iconToSVG,
  mergeIconData,
  replaceIDs,
  svgToData,
  wrapSVGContent
} from '@iconify/utils'
import {transform} from '@svgt/core'
import {fileName, FRAMEWORKS} from '@svgt/core/frameworks'
import {mapValues} from 'es-toolkit'
import {pipe} from 'es-toolkit/fp'
import {reduce} from 'es-toolkit/fp/iterator'
import parse from 'html-react-parser'
import {optimize} from 'svgo/browser'

import {getIconFilePaths, hasValues} from './'
import {cache} from './cache'
import {EMPTY, ICON_CACHE} from './constants'

Symbol
const key = crypto.randomUUID()

const types = ['css', 'json', 'svg', 'txt']

const idCases =
  // https://github.com/antfu-collective/icones/blob/e04ac9277776d791c1fc0696706708baa6a7d89f/src/utils/case.ts
  {
    bare: id => id.replace(/^.*:/, ''),
    barePascal: id =>
      id
        .replace(/^.*:/, '')
        .replaceAll(/(?:^|[-_:]+)(\w)/g, (_, c) => c.toUpperCase()),
    camel: id => id.replaceAll(/[-_:]+(\w)/g, (_, c) => c.toUpperCase()),
    component: id =>
      `<${id.replaceAll(/(?:^|[-_:]+)(\w)/g, (_, c) => c.toUpperCase())} />`,
    componentKebab: id => `<${id.replaceAll(':', '-')} />`,
    dash: id => id.replaceAll(':', '-'),
    doubleHyphen: id => id.replaceAll(':', '--'),
    iconify: id => id,
    iconifyTailwind: id => `icon-[${id.replaceAll(':', '--')}]`,
    pascal: id => id.replaceAll(/(?:^|[-_:]+)(\w)/g, (_, c) => c.toUpperCase()),
    slash: id => id.replaceAll(':', '/'),
    unocss: id => `i-${id.replaceAll(':', '-')}`,
    unocssColon: id => `i-${id}`
  }

const defaults = {
  wrapSvgContentEnd: '',
  wrapSvgContentStart: ''
}

export const buildIcon = Object.assign(
  cache(
    (
      icon,
      {
        color,
        height,
        hFlip,
        rotate,
        vFlip,
        width,
        wrapSvgContentEnd = defaults.wrapSvgContentEnd,
        wrapSvgContentStart = defaults.wrapSvgContentStart
      }
    ) => {
      let to

      {
        const iconData = mergeIconData(icon.data, {
          body: wrapSVGContent(
            icon.data.body,
            wrapSvgContentStart,
            wrapSvgContentEnd
          ),
          hFlip,
          hidden: undefined,
          rotate,
          vFlip
        })

        const svg = iconToSVG(iconData, {
          height: height ?? iconData.height,
          width: width ?? iconData.width
        })

        const {data: html} = pipe(
          svg.body,
          replaceIDs,
          a =>
            iconToHTML(a, {
              ...svg.attributes,
              style: `color: ${color}`
            }),
          optimize
        )

        to = {
          css: getIconCSS(iconData, {
            color,
            iconSelector: '[icon]'
          }),
          dataUrl: svgToData(html),
          frameworks: pipe(
            FRAMEWORKS,
            Object.entries,
            reduce((a, [b, c]) => {
              a[c.label] = {
                data: transform(html, b, {
                  output: {
                    name: icon.name
                  }
                }),
                fileName: fileName(b, icon.name)
              }

              return a
            }, {})
          ),
          html,
          reactElement: parse(html)
        }
      }

      return {
        ...icon,
        [key]: {
          as(fileType) {
            const data = {
              css: to.css,
              json: JSON.stringify(icon.data, undefined, 2),
              svg: to.html,
              txt: to.dataUrl
            }[fileType]

            return hasValues(data)
              ? {
                  data
                }
              : EMPTY.OBJECT
          },
          idCases: mapValues(idCases, value => value(icon.id)),
          paths: types.reduce((a, b) => {
            a[b] = getIconFilePaths(icon, b)

            return a
          }, {}),
          to
        }
      }
    },
    {
      cache: ICON_CACHE,
      getCacheKey: icon => icon.id
    }
  ),
  {
    key
  }
)
