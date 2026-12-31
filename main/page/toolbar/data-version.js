import {useQuery} from '@tanstack/react-query'

import {component} from '../../hocs'
import {DATABASE_URL} from '../../misc/constants'
import {getQueryOptions} from '../../misc/get-query-options'

const queryOptions = getQueryOptions({
  select: pkg => pkg.devDependencies['@iconify/json'],
  url: `${DATABASE_URL}/package.json`
})

const Default = component(() => useQuery(queryOptions).data)

export default <Default />
