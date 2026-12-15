// Starts the built server, fires pairs of concurrent requests (/store + /other)
// that resume from one shared promise, and counts /store responses whose
// payload has no `pinia` key.
import { spawn } from 'node:child_process'

const port = Number(process.env.PORT ?? 3123)
const base = `http://127.0.0.1:${port}`
const maxOffset = 40
const rounds = 5

const server = spawn(process.execPath, ['.output/server/index.mjs'], {
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
  stdio: 'ignore',
})

async function hasPinia(path) {
  const html = await (await fetch(base + path)).text()
  const payload = html.match(/id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
  return payload?.[1].includes('"pinia"') ?? false
}

try {
  for (;;) {
    try {
      await hasPinia('/store?g=warmup')
      await hasPinia('/other?g=warmup2&n=0')
      break
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }

  let missing = 0
  let total = 0
  for (let round = 0; round < rounds; round++) {
    for (let n = 0; n <= maxOffset; n++) {
      for (const storeFirst of [true, false]) {
        const g = `${round}-${n}-${storeFirst}`
        const store = `/store?g=${g}`
        const other = `/other?g=${g}&n=${n}`
        const paths = storeFirst ? [store, other] : [other, store]
        const results = await Promise.all(paths.map(hasPinia))
        const ok = results[paths.indexOf(store)]
        total++
        if (!ok) missing++
      }
    }
  }
  console.log(`missing pinia: ${missing}/${total}`)
  process.exitCode = missing ? 1 : 0
} finally {
  server.kill()
}
