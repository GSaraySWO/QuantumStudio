import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import tseslint from 'typescript-eslint'

// Límites de dependencias (design 2, tasks 1.5, Req 1.7 y 1.10).
// `no-restricted-imports` no se acumula entre bloques: el último bloque que coincide reemplaza al anterior,
// por eso cada bloque compone sus propios patrones con estos helpers.


// Solo src/i18n/catalogs.ts importa los diccionarios; el resto accede a ellos con useT (design 19.7, tarea 21.7).
const NO_LOCALE_DICTIONARIES = [
  {
    group: ['@/content/locales', '@/content/locales/*', '@/content/locales/**'],
    allowTypeImports: true,
    message: 'Solo src/i18n/catalogs.ts importa los diccionarios. Use useT() o tFor() en pruebas.',
  },
]
const restrict = (...groups) => ({
  'no-restricted-imports': ['error', { patterns: [...groups.flat(), ...NO_LOCALE_DICTIONARIES], paths: [] }],
})
const restrictWithPaths = (paths, ...groups) => ({
  'no-restricted-imports': ['error', { patterns: [...groups.flat(), ...NO_LOCALE_DICTIONARIES], paths }],
})
// Servicios, dominio y mocks no resuelven texto: pueden importar msg y tipos, no el traductor (design 20.1, tarea 21.7).
const NO_TRANSLATION_RUNTIME = [
  {
    group: ['@/i18n/translator', '@/i18n/catalogs', '@/i18n/formatters', '@/hooks', '@/hooks/*', '@/app/providers', '@/app/providers/*'],
    allowTypeImports: true,
    message: 'services/, domain/ y mocks/ no resuelven texto: use descriptores (msg) y códigos.',
  },
]
// Usar el idioma o el tema como key remontaría el árbol al cambiar una preferencia (design 18.7).
const PREFERENCE_NAMES = '(locale|theme|preference|resolved|resolvedTheme)'
const PREFERENCE_KEY_SYNTAX = [
  {
    selector: `JSXAttribute[name.name='key'] :matches(Identifier[name=/^${PREFERENCE_NAMES}$/], MemberExpression[property.name=/^${PREFERENCE_NAMES}$/])`,
    message: 'No use el idioma ni el tema como key: cambiar una preferencia no debe remontar componentes.',
  },
]
const STORAGE_MESSAGE = 'Solo src/preferences/ puede usar el almacenamiento del navegador (idioma y tema).'
const FORMAT_MESSAGE = 'El formato según idioma vive en src/i18n/: use useFormatters() o los marcadores tipados de t().'
const FORMAT_METHODS = ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString', 'toLocaleUpperCase', 'toLocaleLowerCase', 'localeCompare']
/** Reglas de API restringidas. `storage` y `formatting` indican qué restricción aplica en la carpeta. */
const restrictedApis = ({ storage, formatting }) => ({
  'no-restricted-globals': [
    'error',
    ...(storage ? ['localStorage', 'sessionStorage', 'indexedDB', 'caches'].map((name) => ({ name, message: STORAGE_MESSAGE })) : []),
    ...(formatting ? [{ name: 'Intl', message: FORMAT_MESSAGE }] : []),
  ],
  'no-restricted-properties': [
    'error',
    ...(storage
      ? [
          ...['localStorage', 'sessionStorage', 'indexedDB', 'caches'].flatMap((property) =>
            ['window', 'globalThis', 'self'].map((object) => ({ object, property, message: STORAGE_MESSAGE })),
          ),
          { object: 'document', property: 'cookie', message: 'No se usan cookies (Req 28.2).' },
        ]
      : []),
    ...(formatting
      ? [...FORMAT_METHODS.map((property) => ({ property, message: FORMAT_MESSAGE })), ...['window', 'globalThis'].map((object) => ({ object, property: 'Intl', message: FORMAT_MESSAGE }))]
      : []),
  ],
})
const NO_MOCKS = [
  {
    group: ['@/mocks', '@/mocks/*', '@/services/mock', '@/services/mock/*', '@/services/registry'],
    message: 'La UI debe depender de contratos (@/services/contracts), no de implementaciones mock.',
  },
]
// Solo services/registry.ts puede importar implementaciones mock (Req 15.7, tarea 9.7). @/mocks/data es dato, no implementación.
const NO_MOCK_IMPLEMENTATIONS = [
  {
    group: ['@/services/mock', '@/services/mock/*', '**/services/mock', '**/services/mock/*', './mock', './mock/*'],
    message: 'Solo services/registry.ts puede importar implementaciones mock.',
  },
]

// Solo import() dinámico está permitido para el módulo HTML (Req 19.5).
const NO_STATIC_HTML_ENTRY = [
  {
    group: ['@/domain/html/generateApplicationHtml'],
    allowTypeImports: true,
    message: 'El módulo de generación HTML se carga solo con import() dinámico.',
  },
]
const NO_FEATURE_IMPORTS_FROM_SHARED = [
  { group: ['@/features', '@/features/*'], message: 'components/ no puede importar desde features/.' },
]
const noSibling = (name) => [
  {
    group: [`@/features/${name}`, `@/features/${name}/*`],
    message: `Los flujos son independientes: no se permite importar desde features/${name}.`,
  },
]
const domainSiblings = (self) =>
  ['html', 'architecture', 'cost']
    .filter((name) => name !== self)
    .map((name) => ({
      group: [`@/domain/${name}`, `@/domain/${name}/*`],
      message: `domain/${self} no puede importar domain/${name}: los módulos son independientes.`,
    }))
const NO_REACT = [
  { name: 'react', message: 'domain/ es lógica pura y no puede importar React.' },
  { name: 'react-dom', message: 'domain/ es lógica pura y no puede importar React.' },
]
const NO_REACT_PATTERNS = [{ group: ['react/*', 'react-dom/*'], message: 'domain/ es lógica pura y no puede importar React.' }]

const UI_LAYERS = [
  'src/pages/**/*.{ts,tsx}',
  'src/features/**/*.{ts,tsx}',
  'src/components/**/*.{ts,tsx}',
  'src/layouts/**/*.{ts,tsx}',
  'src/hooks/**/*.{ts,tsx}',
  'src/state/**/*.{ts,tsx}',
]

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules', 'playwright-report', 'test-results'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, jsxA11y.flatConfigs.recommended],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  // Almacenamiento del navegador solo en src/preferences/ (Req 28.1, 28.2, tarea 20.9) y formato según idioma solo en
  // src/i18n/ (Req 26.1, tarea 23.4). Las dos restricciones usan las mismas reglas, por eso se componen por carpeta.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/preferences/**', 'src/i18n/**', 'src/**/*.test.{ts,tsx}', 'src/test/**'],
    rules: restrictedApis({ storage: true, formatting: true }),
  },
  {
    files: ['src/preferences/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}'],
    rules: restrictedApis({ storage: false, formatting: true }),
  },
  {
    files: ['src/i18n/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}'],
    rules: restrictedApis({ storage: true, formatting: false }),
  },
  // Ninguna otra pieza importa implementaciones mock; las capas de UI y los módulos de dominio la repiten abajo.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/services/registry.ts', 'src/services/mock/**', 'src/i18n/catalogs.ts', 'src/**/*.test.{ts,tsx}', 'src/test/**'],
    rules: restrict(NO_MOCK_IMPLEMENTATIONS),
  },
  // Capas de UI: sin mocks y sin importación estática del módulo HTML.
  {
    files: ['src/pages/**/*.{ts,tsx}', 'src/layouts/**/*.{ts,tsx}', 'src/hooks/**/*.{ts,tsx}', 'src/state/**/*.{ts,tsx}'],
    rules: restrict(NO_MOCKS, NO_STATIC_HTML_ENTRY),
  },
  {
    files: ['src/components/**/*.{ts,tsx}'],
    rules: restrict(NO_MOCKS, NO_STATIC_HTML_ENTRY, NO_FEATURE_IMPORTS_FROM_SHARED),
  },
  {
    files: ['src/features/modernization/**/*.{ts,tsx}'],
    rules: restrict(NO_MOCKS, NO_STATIC_HTML_ENTRY, noSibling('newapp')),
  },
  {
    files: ['src/features/newapp/**/*.{ts,tsx}'],
    rules: restrict(NO_MOCKS, NO_STATIC_HTML_ENTRY, noSibling('modernization')),
  },
  // Módulos de dominio independientes y sin React.
  ...['html', 'architecture', 'cost'].map((name) => ({
    files: [`src/domain/${name}/**/*.{ts,tsx}`],
    rules: restrictWithPaths(NO_REACT, domainSiblings(name), NO_REACT_PATTERNS, NO_MOCK_IMPLEMENTATIONS, NO_TRANSLATION_RUNTIME),
  })),
  // Resto de dominio: sin React, sin traductor y sin mocks (tarea 21.7).
  {
    files: ['src/domain/catalog/**/*.{ts,tsx}', 'src/domain/source/**/*.{ts,tsx}', 'src/domain/steps/**/*.{ts,tsx}', 'src/domain/validation/**/*.{ts,tsx}'],
    rules: restrictWithPaths(NO_REACT, NO_REACT_PATTERNS, NO_MOCK_IMPLEMENTATIONS, NO_TRANSLATION_RUNTIME),
  },
  // Servicios y mocks devuelven códigos y descriptores, nunca texto resuelto.
  {
    files: ['src/services/**/*.{ts,tsx}'],
    ignores: ['src/services/registry.ts', 'src/services/mock/**'],
    rules: restrict(NO_MOCK_IMPLEMENTATIONS, NO_TRANSLATION_RUNTIME),
  },
  {
    files: ['src/services/registry.ts', 'src/services/mock/**/*.{ts,tsx}'],
    rules: restrict(NO_TRANSLATION_RUNTIME),
  },
  {
    files: ['src/mocks/**/*.{ts,tsx}'],
    rules: restrict(NO_MOCK_IMPLEMENTATIONS, NO_TRANSLATION_RUNTIME),
  },
  // El núcleo de localización es TypeScript puro.
  {
    files: ['src/i18n/**/*.{ts,tsx}'],
    ignores: ['src/i18n/catalogs.ts'],
    rules: restrictWithPaths(NO_REACT, NO_REACT_PATTERNS),
  },
  {
    files: ['src/i18n/catalogs.ts'],
    rules: { 'no-restricted-imports': ['error', { paths: NO_REACT, patterns: NO_REACT_PATTERNS }] },
  },
  // Cambiar idioma o tema nunca remonta componentes.
  {
    files: ['src/**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', ...PREFERENCE_KEY_SYNTAX] },
  },
)