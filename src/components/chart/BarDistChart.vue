<template>
  <div ref="chartRef" :style="{ width: '100%', height }" v-loading="loading"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: { type: Array, default: () => [] },
  height: { type: String, default: '100%' },
  loading: { type: Boolean, default: false }
})

const chartRef = ref(null)
let chartInstance = null
let resizeObserver = null

function initChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const defaultData = [
    { range: '90-100', count: 5 },
    { range: '80-89', count: 12 },
    { range: '70-79', count: 8 },
    { range: '60-69', count: 4 },
    { range: '0-59', count: 2 }
  ]

  const data = props.data.length ? props.data : defaultData

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: params => {
        const p = params[0]
        return `${p.name}<br/>人数: <b>${p.value}</b>`
      }
    },
    grid: { left: '3%', right: '4%', bottom: '10%', top: '5%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.map(d => d.range || d.name),
      axisLabel: { fontSize: 12 }
    },
    yAxis: {
      type: 'value',
      name: '人数',
      minInterval: 1
    },
    series: [{
      type: 'bar',
      data: data.map((d, idx) => ({
        value: d.count || d.value || 0,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: barColor(idx, data.length, 0.8) },
            { offset: 1, color: barColor(idx, data.length, 0.2) }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      })),
      barWidth: '50%',
      label: {
        show: true,
        position: 'top',
        formatter: p => p.value > 0 ? p.value : ''
      }
    }]
  }

  chartInstance.setOption(option, true)
}

function barColor(idx, total, opacity) {
  const ratio = idx / Math.max(total - 1, 1)
  if (ratio < 0.25) return `rgba(245,108,108,${opacity})`
  if (ratio < 0.5) return `rgba(230,162,60,${opacity})`
  if (ratio < 0.75) return `rgba(64,158,255,${opacity})`
  return `rgba(103,194,58,${opacity})`
}

watch(() => props.data, () => nextTick(() => initChart()), { deep: true })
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
