import { common } from './common'
import { shell } from './shell'
import { scenarios } from './scenarios'
import { modernization } from './modernization'
import { newapp } from './newapp'
import { workflow } from './workflow'
import { activity } from './activity'
import { errors } from './errors'
import { architecture } from './architecture'
import { cost } from './cost'
import { a11y } from './a11y'

/** Diccionario canónico. Las claves de mensaje se derivan de este objeto (design 19.3). */
export const es = {
  common,
  shell,
  scenarios,
  modernization,
  newapp,
  workflow,
  activity,
  errors,
  architecture,
  cost,
  a11y,
} as const
