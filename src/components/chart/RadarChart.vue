<template>
  <div ref="chartRef" :style="{ width: '100%', height }" v-loading="loading"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick, inject } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: { type: Array, default: () => [] },
  dimensions: { type: Array, default: () => [] },
  height: { type: String, default: '100%' },
  loading: { type: Boolean, default: false }
})

const chartRef = ref(null)
let chartInstance = null
let resizeObserver = null

// 默认维度
const defaultDimensions = [
  { name: '出勤率', max: 100 },
  { name: '作业完成度', max: 100 },
  { name: '课堂表现', max: 100 },
  { name: '实验操作', max: 100 },
  { name: '随堂测验', max: 100 }
]

const colorPalette = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#B37FEB']

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)

  const dims = props.dimensions.length ? props.dimensions : defaultDimensions

  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: props.data.map(d => d.name),
      bottom: 0,
      textStyle: { fontSize: 12 }
    },
    radar: {
      indicator: dims.map(d => ({
        name: d.name || d,
        max: d.max || 100
      })),
      center: ['50%', '50%'],
      radius: '65%',
      axisName: { color: '#555', fontSize: 12 }
    },
    series: [{
      type: 'radar',
      data: props.data.map((item, idx) => ({
        value: item.values || item.value || [],
        name: item.name,
        areaStyle: {
          color: colorPalette[idx % colorPalette.length],
          opacity: 0.15
        },
        lineStyle: {
          color: colorPalette[idx % colorPalette.length]
        },
        itemStyle: {
          color: colorPalette[idx % colorPalette.length]
        }
      }))
    }]
  }

  chartInstance.setOption(option, true)
}

// 监听数据变化
watch(() => props.data, () => {
  nextTick(() => {
    if (chartInstance) {
      initChart()
    } else {
      initChart()
    }
  })
}, { deep: true, immediate: true })

// 响应式
onMounted(() => {
  nextTick(() => {
    initChart()
    resizeObserver = new ResizeObserver(() => {
      chartInstance?.resize()
    })
    if (chartRef.value) {
      resizeObserver.observe(chartRef.value)
    }
  })
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  chartInstance?.dispose()
  chartInstance = null
})
</script>
