<script setup lang="ts">
import { onMounted, ref } from 'vue'
import '../data/static-region-city-geo.js'
import '../graduate-analysis/data.js'
import '../graduate-analysis/model.js'
import '../results-home/motion.js'
import '../results-home/graduate-analysis.js'

const host = ref<HTMLElement>()

onMounted(() => {
  const panel = document.createElement('results-graduate-analysis')
  panel.setAttribute('asset-base', './results-assets/')
  host.value?.appendChild(panel)
})
</script>

<template>
  <div ref="host" class="results-graduate-host"></div>
</template>
