<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import '../talent-plan/data.js'
import '../talent-plan/model.js'
import '../talent-plan/files.js'
import '../talent-compare/research-data.js'
import '../talent-compare/assets/echarts.min.js'
import '../talent-compare/model.js'
import '../talent-compare/icons.js'
import '../talent-compare/views.js'
import '../talent-compare/charts.js'
import '../talent-compare/element.js'

const emit = defineEmits<{ addReference: [plan: Record<string, unknown>] }>()
const host = ref<HTMLElement>()
let panel: HTMLElement | undefined
const onAddReference = (event: Event) => {
  const detail = (event as CustomEvent)?.detail
  if (detail?.plan) emit('addReference', detail.plan)
}
onMounted(() => {
  panel = document.createElement('talent-comparison')
  panel.addEventListener('talent-compare-add-reference', onAddReference)
  host.value?.appendChild(panel)
})
onBeforeUnmount(() => panel?.removeEventListener('talent-compare-add-reference', onAddReference))
</script>
<template><div ref="host" class="talent-comparison-host"></div></template>
