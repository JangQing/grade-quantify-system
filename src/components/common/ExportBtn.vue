<template>
  <el-dropdown trigger="click" @command="handleExport">
    <el-button :type="type" :disabled="disabled">
      <el-icon><Download /></el-icon>
      {{ text }}
      <el-icon class="el-icon--right"><ArrowDown /></el-icon>
    </el-button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="excel">
          <el-icon><Document /></el-icon>导出 Excel
        </el-dropdown-item>
        <el-dropdown-item command="csv">
          <el-icon><DocumentCopy /></el-icon>导出 CSV
        </el-dropdown-item>
        <el-dropdown-item command="chart" v-if="showChartExport">
          <el-icon><Picture /></el-icon>导出图表 (PNG)
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup>
import { exportToExcel, exportToCSV } from '@/utils/export'

const props = defineProps({
  data: { type: Array, default: () => [] },
  filename: { type: String, default: '导出数据' },
  type: { type: String, default: 'primary' },
  text: { type: String, default: '导出' },
  disabled: { type: Boolean, default: false },
  showChartExport: { type: Boolean, default: false }
})

const emit = defineEmits(['export-chart'])

function handleExport(command) {
  if (command === 'excel') {
    exportToExcel(props.data, props.filename)
  } else if (command === 'csv') {
    exportToCSV(props.data, props.filename)
  } else if (command === 'chart') {
    emit('export-chart')
  }
}
</script>
