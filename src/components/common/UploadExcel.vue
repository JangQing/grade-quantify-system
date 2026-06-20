<template>
  <div class="upload-excel">
    <el-upload
      ref="uploadRef"
      :auto-upload="false"
      accept=".xlsx,.xls"
      :on-change="handleFileChange"
      :limit="1"
      drag
    >
      <el-icon class="upload-icon" :size="40"><UploadFilled /></el-icon>
      <div class="upload-text">
        将 Excel 文件拖拽到此处，或 <em>点击选择</em>
      </div>
      <template #tip>
        <div class="upload-tip">
          支持 .xlsx, .xls 格式
          <el-link type="primary" :underline="false" @click.stop="downloadTemplate">
            下载导入模板
          </el-link>
        </div>
      </template>
    </el-upload>

    <div v-if="previewData.length" class="preview-section">
      <h4>数据预览（前5行）</h4>
      <el-table :data="previewData.slice(0, 5)" border size="small" max-height="250">
        <el-table-column v-for="col in previewColumns" :key="col" :prop="col" :label="col" min-width="100" />
      </el-table>
      <div class="preview-actions">
        <span class="preview-info">共解析 {{ totalRows }} 行数据</span>
        <el-button type="primary" @click="confirmImport" :loading="importing">
          确认导入
        </el-button>
        <el-button @click="clearPreview">取消</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import * as XLSX from 'xlsx'
import { ElMessage } from 'element-plus'
import { exportToExcel } from '@/utils/export'

const emit = defineEmits(['success', 'error'])
const uploadRef = ref(null)
const previewData = ref([])
const previewColumns = ref([])
const totalRows = ref(0)
const importing = ref(false)
let rawData = []

function handleFileChange(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json(sheet, { defval: '' })

      if (!json.length) {
        ElMessage.warning('文件中没有数据')
        return
      }

      rawData = json
      previewColumns.value = Object.keys(json[0])
      previewData.value = json
      totalRows.value = json.length
      ElMessage.success(`成功解析 ${json.length} 条数据`)
    } catch (err) {
      ElMessage.error('文件解析失败: ' + err.message)
      emit('error', err)
    }
  }
  reader.readAsArrayBuffer(file.raw)
}

function confirmImport() {
  importing.value = true
  try {
    emit('success', rawData)
    ElMessage.success('数据导入成功')
    clearPreview()
  } catch (err) {
    ElMessage.error('导入失败')
    emit('error', err)
  } finally {
    importing.value = false
  }
}

function clearPreview() {
  previewData.value = []
  previewColumns.value = []
  totalRows.value = 0
  rawData = []
  uploadRef.value?.clearFiles()
}

function downloadTemplate() {
  const template = [
    { 学号: '2024001', 姓名: '示例学生', 出勤: 90, 作业: 85, 课堂表现: 80, 实验: 88, 随堂测验: 82 }
  ]
  exportToExcel(template, '成绩导入模板')
}
</script>

<style scoped>
.upload-excel {
  padding: 10px 0;
}
.upload-icon { margin-bottom: 10px; }
.upload-text { font-size: 14px; color: #606266; }
.upload-text em { color: #409EFF; font-style: normal; }
.upload-tip { font-size: 12px; color: #909399; margin-top: 8px; }
.preview-section { margin-top: 20px; }
.preview-section h4 { margin-bottom: 10px; color: #303133; }
.preview-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 12px;
}
.preview-info { font-size: 13px; color: #909399; margin-right: auto; }
</style>
