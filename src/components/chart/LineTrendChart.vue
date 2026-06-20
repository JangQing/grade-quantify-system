<template>
  <div ref="chartRef" :style="{ width: '100%', height }" v-loading="loading"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: { type: Object, default: () => ({ dates: [], series: [] }) },
  height: { type: String, default: '100%' },
  loading: { type: Boolean, default: false },
  smooth: { type: Boolean, default: true }
})

const chartRef = ref(null)
let chartInstance = null
let resizeObserver = null

function initChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const { dates, series } = props.data

  const option = {
    tooltip: {
      trigger: 'axis',
      crossStyle: { color: '#999' }
    },
    legend: {
      data: series?.map(s => s.name) || [],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '5%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates || [],
      boundaryGap: false,
      axisLabel: { fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      axisLabel: { fontSize: 11 }
    },
    series: (series || []).map((s, idx) => ({
      name: s.name,
      type: 'line',
      smooth: props.smooth,
      symbol: 'circle',
      symbolSize: 6,
      data: s.data || [],
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: getColor(idx, 0.3) },
          { offset: 1, color: getColor(idx, 0.02) }
        ])
      },
      lineStyle: { width: 2 },
      markLine: s.showAverage !== false ? {
        silent: true,
        data: [{ type: 'average', name: '平均分' }],
        label: { formatter: '平均分: {c}' }
      } : undefined
    }))
  }

  chartInstance.setOption(option, true)
}

function getColor(idx, opacity) {
  const colors = [
    `rgba(64,158,255,${opacity})`,
    `rgba(103,194,58,${opacity})`,
    `rgba(230,162,60,${opacity})`,
    `rgba(245,108,108,${opacity})`
  ]
  return colors[idx % colors.length]
}

watch(() => props.data, () => {
  nextTick(() => initChart())
}, { deep: true, immediate: true })

onMounted(() => {
  nextTick(() => {
    initChart()
    resizeObserver = new ResizeObserver(() => chartInstance?.resize())
    if (chartRef.value) resizeObserver.observe(chartRef.value)
  })
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  chartInstance?.dispose()
  chartInstance = null
})
</script>
