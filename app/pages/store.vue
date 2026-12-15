<script setup lang="ts">
import { sharedGate } from '~/gate'

// this page uses a store: its payload must contain `pinia`
const counter = useCounter()
await sharedGate(String(useRoute().query.g))
</script>

<template>
  <div>{{ counter.n }}</div>
</template>
