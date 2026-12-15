// Two requests of a pair await one shared promise, as concurrent requests do
// when they wait for the same lazily loaded chunk or the same deduplicated fetch.
const gates = new Map<string, Promise<void>>()

export function sharedGate(key: string) {
  if (!gates.has(key)) {
    gates.set(key, new Promise((resolve) => setTimeout(resolve, 100)))
  }
  return gates.get(key)!
}
