<script setup lang="ts">
import { sharedGate } from '~/gate'

const query = useRoute().query
await sharedGate(String(query.g))
// shift where this page resumes by `n` microtasks, so that one of the
// offsets lines up with the `app:rendered` hook of the concurrent /store
for (let i = 0; i < Number(query.n); i++) await Promise.resolve()
</script>

<template>
  <div />
</template>
