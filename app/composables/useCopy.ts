/** Copy to clipboard with a short confirmation. If the browser refuses, the text stays selectable and nothing is claimed. */
export function useCopy() {
  const copied = ref<string | null>(null)
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      copied.value = text
      setTimeout(() => {
        if (copied.value === text) copied.value = null
      }, 2500)
    } catch {
      copied.value = null
    }
  }
  return { copied, copy }
}
