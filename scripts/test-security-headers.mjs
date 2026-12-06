import assert from 'node:assert/strict'
import config from '../next.config.ts'

const expectedPolicy =
  "object-src 'none'; base-uri 'self'; frame-ancestors 'self'"
const originalNodeEnv = process.env.NODE_ENV

function headerValue(headers, key) {
  return headers.find(
    (header) => header.key.toLowerCase() === key.toLowerCase()
  )?.value
}

try {
  for (const environment of ['production', 'development']) {
    process.env.NODE_ENV = environment
    const rules = await config.headers()
    const globalRule = rules.find((rule) => rule.source === '/(.*)')

    assert.ok(globalRule, 'global header rule must remain present')
    assert.equal(
      headerValue(globalRule.headers, 'X-Frame-Options'),
      'SAMEORIGIN'
    )
    assert.equal(
      headerValue(globalRule.headers, 'Content-Security-Policy'),
      environment === 'production' ? expectedPolicy : undefined
    )
    assert.equal(config.output, 'standalone')
  }

  console.log(
    'Next.js security-header configuration: PASS (production and development)'
  )
} finally {
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV
  else process.env.NODE_ENV = originalNodeEnv
}
