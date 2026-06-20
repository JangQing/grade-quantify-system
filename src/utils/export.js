import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

/**
 * 导出数据为 Excel 文件
 * @param {Array} data - 数据数组
 * @param {string} filename - 文件名（不含扩展名）
 */
export function exportToExcel(data, filename = '成绩数据') {
  if (!data || !data.length) {
    ElMessage.warning('没有数据可以导出')
    return
  }

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')

  // 自动列宽
  const colWidths = Object.keys(data[0]).map(key => {
    const maxLen = Math.max(
      key.length * 2,
      ...data.map(row => String(row[key] || '').length)
    )
    return { wch: Math.min(maxLen + 4, 30) }
  })
  ws['!cols'] = colWidths

  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([buf], { type: 'application/octet-stream' })
  saveAs(blob, `${filename}_${new Date().toLocaleDateString()}.xlsx`)
}

/**
 * 导出 ECharts 图表为图片
 * @param {HTMLElement} canvas - ECharts 图表实例的 canvas 元素
 * @param {string} filename - 文件名
 */
export function exportChart(canvas, filename = '图表') {
  if (!canvas) {
    ElMessage.warning('图表尚未加载')
    return
  }
  const link = document.createElement('a')
  link.download = `${filename}_${Date.now()}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

/**
 * 将表格数据转换为 CSV
 */
export function exportToCSV(data, filename = '数据') {
  if (!data || !data.length) return

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(h => {
        let val = String(row[h] || '')
        if (val.includes(',') || val.includes('"') || val.includes('\n')) {
          val = `"${val.replace(/"/g, '""')}"`
        }
        return val
      }).join(',')
    )
  ].join('\n')

  const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `${filename}.csv`)
}
