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

const gradeColors = {
  '优秀': '#67C23A',
  '良好': '#409EFF',
  '中等': '#E6A23C',
  '及格': '#F56C6C',
  '不及格': '#909399'
}

function initChart() {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const defaultData = [
    { name: '优秀', value: 5 },
    { name: '良好', value: 12 },
    { name: '中等', value: 8 },
    { name: '及格', value: 4 },
    { name: '不及格', value: 2 }
  ]

  const data = props.data.length ? props.data : defaultData
  const total = data.reduce((s, d) => s + (d.value || 0), 0)

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: params => {
        const pct = ((params.value / total) * 100).toFixed(1)
        return `${params.name}<br/>人数: ${params.value} (${pct}%)`
      }
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      data: data.map(d => d.name)
    },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['40%', '50%'],
      avoidLabelOverlap: true,
      padAngle: 2,
      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: true,
        formatter: params => `${params.name}\n${((params.value / total) * 100).toFixed(1)}%`
      },
      emphasis: {
        label: { show: true, fontSize: 14, fontWeight: 'bold' }
      },
      data: data.map(d => ({
        name: d.name,
        value: d.value || 0,
        itemStyle: { color: gradeColors[d.name] || '#409EFF' }
      }))
    }],
    graphic: total > 0 ? [{
      type: 'text',
      left: '29%',
      top: '48%',
      style: {
        text: `共${total}人`,
        textAlign: 'center',
        fill: '#606266',
        fontSize: 14,
        fontWeight: 400
      }
    }] : []
  }

  chartInstance.setOption(option, true)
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
