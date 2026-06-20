<template>
  <div class="score-entry">
    <div class="page-header">
      <h2>成绩录入</h2>
      <p>选择课程，录入学生各维度平时成绩</p>
    </div>

    <!-- 选择课程 -->
    <div class="filter-bar">
      <span class="filter-label">选择课程：</span>
      <el-select v-model="selectedCourse" placeholder="请选择课程" style="width: 250px;" @change="onCourseChange">
        <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
    </div>

    <!-- 权重配置提示 -->
    <el-alert
      v-if="weightTip"
      :title="weightTip"
      type="info"
      show-icon
      :closable="false"
      style="margin-bottom: 16px;"
    />

    <!-- 成绩录入表格 -->
    <el-card v-if="selectedCourse" shadow="never">
      <template #header>
        <div class="flex-between">
          <span><b>成绩录入表</b> — 总分自动按权重计算</span>
          <div>
            <el-button @click="showImport = true"><el-icon><Upload /></el-icon>批量导入</el-button>
            <el-button type="primary" @click="saveAll" :loading="saving">
              <el-icon><Check /></el-icon>保存
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="scoreEntries" border max-height="600" v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="studentId" label="学号" width="110" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column v-for="dim in dimensions" :key="dim.key" :label="dim.label" width="110" align="center">
          <template #default="{ row }">
            <el-input-number
              v-model="row[dim.key]"
              :min="0"
              :max="100"
              :step="1"
              size="small"
              controls-position="right"
              style="width: 85px;"
              @change="recalc(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="总评" width="90" align="center" fixed="right">
          <template #default="{ row }">
            <span :style="{ color: row.total >= 60 ? '#67C23A' : '#F56C6C', fontWeight: 'bold', fontSize: '16px' }">
              {{ row.total ?? '-' }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 未选择课程提示 -->
    <el-empty v-else description="请先选择课程后录入成绩" />

    <!-- 批量导入对话框 -->
    <el-dialog v-model="showImport" title="批量导入成绩" width="600px">
      <UploadExcel @success="handleImportSuccess" @error="handleImportError" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import UploadExcel from '@/components/common/UploadExcel.vue'
import { calcWeightedScore } from '@/utils/format'

const selectedCourse = ref(null)
const loading = ref(false)
const saving = ref(false)
const showImport = ref(false)

const courses = [
  { id: 1, name: 'Web前端开发技术' },
  { id: 2, name: '数据结构与算法' }
]

const dimensions = [
  { key: 'attendance', label: '出勤(10%)' },
  { key: 'homework', label: '作业(30%)' },
  { key: 'performance', label: '课堂表现(20%)' },
  { key: 'experiment', label: '实验(20%)' },
  { key: 'quiz', label: '随堂测验(20%)' }
]

const weights = {
  attendance: 10,
  homework: 30,
  performance: 20,
  experiment: 20,
  quiz: 20
}

const weightTip = computed(() => {
  if (!selectedCourse.value) return ''
  return `当前权重配置：出勤${weights.attendance}% | 作业${weights.homework}% | 课堂表现${weights.performance}% | 实验${weights.experiment}% | 随堂测验${weights.quiz}%`
})

const scoreEntries = reactive([])

const defaultStudents = [
  { studentId: '2024001', name: '王小明', attendance: 95, homework: 85, performance: 78, experiment: 88, quiz: 82, total: 0 },
  { studentId: '2024002', name: '李小红', attendance: 98, homework: 92, performance: 88, experiment: 90, quiz: 85, total: 0 },
  { studentId: '2024003', name: '张小华', attendance: 88, homework: 75, performance: 80, experiment: 72, quiz: 78, total: 0 },
  { studentId: '2024004', name: '刘大伟', attendance: 70, homework: 65, performance: 68, experiment: 60, quiz: 62, total: 0 },
  { studentId: '2024005', name: '陈小丽', attendance: 60, homework: 55, performance: 58, experiment: 50, quiz: 52, total: 0 }
]

function onCourseChange() {
  loading.value = true
  setTimeout(() => {
    scoreEntries.length = 0
    defaultStudents.forEach(s => {
      s.total = calcWeightedScore({ ...s }, weights)
      scoreEntries.push({ ...s })
    })
    loading.value = false
  }, 300)
}

function recalc(row) {
  row.total = calcWeightedScore(row, weights)
}

function saveAll() {
  saving.value = true
  setTimeout(() => {
    saving.value = false
    ElMessage.success(`已保存 ${scoreEntries.length} 条成绩记录`)
  }, 800)
}

function handleImportSuccess(data) {
  ElMessage.success(`成功导入 ${data.length} 条数据`)
  showImport.value = false
}

function handleImportError(err) {
  ElMessage.error('导入失败: ' + err.message)
}
</script>

<style scoped>
.score-entry {
  max-width: 1200px;
  margin: 0 auto;
}
.filter-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
  white-space: nowrap;
}
.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
