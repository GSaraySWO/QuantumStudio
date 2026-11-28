import { describe, expect, it } from 'vitest'
import { ICON_MAP } from '@/components/common/IconByKey'
import type { AwsServiceId } from '@/types'
import { expectKeysResolveInAllLocales, tFor } from '@/test/localeFixtures'
import { awsServiceCatalog, awsServiceIds } from './awsServiceCatalog'

const EXPECTED: AwsServiceId[] = ['cloudfront', 's3', 'amplify', 'api-gateway', 'lambda', 'dynamodb', 'rds', 'cognito', 'bedrock']

describe('awsServiceCatalog (7.1)', () => {
  it('contiene exactamente los nueve servicios del Req 11.2', () => {
    expect([...awsServiceIds].sort()).toEqual([...EXPECTED].sort())
  })

  it('cada entrada tiene los campos requeridos y su clave coincide con el id', () => {
    for (const [key, entry] of Object.entries(awsServiceCatalog)) {
      expect(entry.id).toBe(key)
      expect(entry.name.trim()).not.toBe('')
      expectKeysResolveInAllLocales([entry.categoryKey, entry.descriptionKey, entry.responsibilityKey], `awsServiceCatalog.${key}`)
      for (const locale of ['es', 'en', 'pt-BR'] as const) {
        expect(tFor(locale)(entry.responsibilityKey as 'architecture.services.s3.responsibility', { name: '«N»' })).toContain('«N»')
      }
    }
  })

  it('los nombres usan la denominación oficial de AWS', () => {
    expect(awsServiceCatalog.cloudfront.name).toBe('Amazon CloudFront')
    expect(awsServiceCatalog.lambda.name).toBe('AWS Lambda')
    expect(awsServiceCatalog.amplify.name).toBe('AWS Amplify')
  })

  it('las claves de icono son distintas y existen en el mapa de iconos', () => {
    const keys = Object.values(awsServiceCatalog).map((entry) => entry.iconKey)
    expect(new Set(keys).size).toBe(9)
    keys.forEach((key) => expect(Object.keys(ICON_MAP)).toContain(key))
  })
})
