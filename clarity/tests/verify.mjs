// Run both test builds without changing .env.local or the production dist folder.
import { build, preview } from 'vite'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

function run(test) {
  execFileSync(process.execPath, [join('tests', test)], { stdio: 'inherit' })
}

async function browserCheck(mock) {
  process.env.VITE_SUPABASE_URL = mock ? 'https://example.supabase.co' : ''
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = mock ? 'sb_publishable_mock' : ''
  const outDir = await mkdtemp(join(tmpdir(), 'clarity-check-'))
  const config = {
    envDir: false,
    build: { outDir, emptyOutDir: false },
    preview: { host: '127.0.0.1', port: mock ? 4183 : 4173, strictPort: true },
  }
  try {
    await build(config)
    const server = await preview(config)
    try {
      // Keep the event loop free so Vite can serve browser requests.
      const tests = mock ? ['mock-cloud.mjs'] : ['check.mjs', 'analytics.mjs', 'pomodoro.mjs', 'journal.mjs', 'recovery.mjs']
      for (const test of tests) await import(`./${test}`)
    } finally {
      await server.close()
    }
  } finally {
    await rm(outDir, { recursive: true, force: true })
  }
}

run('policies.mjs')
run('upgrade.mjs')
await browserCheck(true)
await browserCheck(false)
