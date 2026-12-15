# `@pinia/nuxt`: payload loses `pinia` under concurrent SSR

Under concurrent server rendering, a page that uses a store can be sent with no
`pinia` key in its payload. The store state is then lost on hydration.

`@pinia/nuxt`'s `app:rendered` hook resolves the app with `useNuxtApp()`.
Nuxt's `tryUseNuxtApp()` prefers `getCurrentInstance()?.appContext.app.$nuxt`.
After an `await` in `<script setup>` resumes, Vue's `withAsyncContext` restores
that component's instance and clears it one microtask later. If a concurrent
request runs its `app:rendered` hook in that microtask, the hook gets the other
request's app. It writes that app's state into that app's payload. Its own
payload gets no `pinia`.

## Steps

```sh
pnpm i
pnpm repro
```

`pnpm repro` builds the app, starts the production server, and sends pairs of
concurrent requests. Each pair is `/store` (uses a store) and `/other` (no
store). Both pages await one shared promise, like two requests that wait for the
same lazily loaded chunk or the same deduplicated fetch. `/other` then waits
`n` more microtasks (`n` = 0..40) so that one offset lines up with the
`app:rendered` hook of `/store`. The script checks the `__NUXT_DATA__` payload
of every `/store` response and prints:

```
missing pinia: X/N
```

## Expected

`missing pinia: 0/410`: every `/store` payload contains `pinia`.

## Actual

`missing pinia: 5/410`, the same on 4 runs here. Each miss is a 200 response whose payload has no `pinia` key.

With the plugin's own `nuxtApp` used in the hook instead of `useNuxtApp()`
(patch `node_modules/@pinia/nuxt/dist/runtime/plugin.js`), the same run prints
`missing pinia: 0/410`.

## Versions

- `nuxt` 4.7.1 (Nitro 2.14.0, Vite 8.4.3)
- `vue` 3.5.47
- `pinia` 4.1.0
- `@pinia/nuxt` 1.0.3
- Node.js 22.23.4, pnpm 12.29.0 (lockfile v9)

`experimental.asyncContext: true` gives the same `5/410`.
