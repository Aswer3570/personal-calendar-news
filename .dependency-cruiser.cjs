/** Правила описаны в docs/dependencies.md */
const forbid = (name, from, to) => ({ name, severity: 'error', from, to })

module.exports = {
  forbidden: [
    forbid('no-circular', {}, { circular: true }),
    forbid('no-unresolvable', {}, { couldNotResolve: true }),

    forbid('common-isolated', { path: '^common/' }, { path: '^(app|client|server)/' }),
    forbid(
      'common-only-zod',
      { path: '^common/', pathNot: '\\.test\\.ts$' },
      { dependencyTypes: ['npm', 'npm-dev', 'core'], pathNot: 'node_modules/zod/' },
    ),
    forbid(
      'common-leaves',
      { path: '^common/(types|constants)/([^/]+)' },
      { path: '^common/(?!$1/)' },
    ),
    forbid('common-utils', { path: '^common/utils/' }, { path: '^common/schemas/' }),
    forbid(
      'common-public-api',
      { path: '^(app|client|server)/' },
      { path: '^common/[^/]+/(?!index\\.ts$)' },
    ),
    forbid(
      'common-inner-public-api',
      { path: '^common/([^/]+)/' },
      {
        path: '^common/[^/]+/(?!index\\.ts$)',
        pathNot: '^common/$1/',
      },
    ),

    forbid('client-isolated', { path: '^client/' }, { path: '^(app|server)/' }),
    forbid('server-isolated', { path: '^server/' }, { path: '^(app|client)/' }),
    forbid(
      'server-no-framework',
      { path: '^server/' },
      { path: 'node_modules/(next|react|react-dom)/' },
    ),

    forbid('api-no-client', { path: '^app/api/' }, { path: '^client/' }),
    forbid('pages-no-server', { path: '^app/(?!api/)' }, { path: '^server/' }),
    forbid(
      'app-client-public-api',
      { path: '^(app/|instrumentation|proxy)' },
      {
        path: '^client/',
        pathNot: '^client/(app|pages/[^/]+)/index\\.ts$',
      },
    ),
    forbid(
      'app-server-public-api',
      { path: '^(app/|instrumentation|proxy)' },
      {
        path: '^server/',
        pathNot: '^server/(services/[^/]+|auth|jobs|errors)/index\\.ts$',
      },
    ),

    forbid(
      'server-module-public-api',
      { path: '^server/((?:services|repositories)/[^/]+|auth|jobs|errors|database)/' },
      {
        path: '^server/((services|repositories)/[^/]+|auth|jobs|errors|database)/(?!index\\.ts$)',
        pathNot: '^server/$1/',
      },
    ),
    forbid(
      'services-layer',
      { path: '^server/services/([^/]+)/' },
      {
        path: '^server/',
        pathNot: '^server/(services/$1|repositories|errors)/',
      },
    ),
    forbid(
      'auth-layer',
      { path: '^server/auth/' },
      { path: '^server/', pathNot: '^server/(auth|repositories|errors)/' },
    ),
    forbid(
      'jobs-layer',
      { path: '^server/jobs/' },
      { path: '^server/', pathNot: '^server/(jobs|services)/' },
    ),
    forbid(
      'repositories-layer',
      { path: '^server/repositories/([^/]+)/' },
      {
        path: '^server/',
        pathNot: '^server/(repositories/$1|database)/',
      },
    ),
    forbid(
      'server-leaves',
      { path: '^server/(database|errors)/' },
      { path: '^server/', pathNot: '^server/$1/' },
    ),
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '\\.test\\.tsx?$' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
}
