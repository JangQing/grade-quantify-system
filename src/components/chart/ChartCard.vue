<template>
  <el-card shadow="hover" class="chart-card">
    <template #header>
      <div class="chart-header">
        <span class="chart-title">{{ title }}</span>
        <slot name="actions" />
      </div>
    </template>
    <div class="chart-body" :style="{ height }" v-loading="loading">
      <slot />
    </div>
  </el-card>
</template>

<script setup>
defineProps({
  title: { type: String, default: '图表' },
  height: { type: String, default: '400px' },
  loading: { type: Boolean, default: false }
})
</script>

<style scoped>
.chart-card {
  margin-bottom: 20px;
}
.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
.chart-body {
  position: relative;
  min-height: 300px;
}
</style>
