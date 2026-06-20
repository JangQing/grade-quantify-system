<template>
  <div class="score-query">
    <div class="page-header">
      <div>
        <h2>成绩查询</h2>
        <p>查看各课程各维度的平时成绩详情</p>
      </div>
      <ExportBtn :data="exportData" filename="成绩查询结果" />
    </div>

    <!-- 过滤栏 -->
    <div class="filter-bar">
      <span class="filter-label">课程：</span>
      <el-select v-model="filters.course" placeholder="选择课程" clearable @change="search">
        <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <span class="filter-label">学期：</span>
      <el-select v-model="filters.semester" placeholder="选择学期" clearable @change="search" style="width: 200px;">
        <el-option label="2024-2025学年第一学期" value="2024-2025-1" />
        <el-option label="2024-2025学年第二学期" value="2024-2025-2" />
      </el-select>
      <span v-if="userStore.isTeacher" class="filter-label">学生：</span>
      <el-input v-if="userStore.isTeacher" v-model="filters.student" placeholder="输入学生姓名" clearable style="width: 160px;" @change="search" />
      <el-button type="primary" @click="search"><el-icon><Search /></el-icon>查询</el-button>
    </div>

    <!-- 成绩表格 -->
    <el-card shadow="never">
      <el-table :data="scoreList" v-loading="loading" stripe :expand-row-keys="expandRows" @expand-change="onExpand">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand-detail">
              <el-descriptions :column="5" border size="small">
                <el-descriptions-item v-for="d in dimensions" :key="d.key" :label="d.label">
                  {{ row[d.key] ?? '-' }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="studentId" label="学号" width="110" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="course" label="课程" min-width="150" />
        <el-table-column prop="total" label="总评" width="90" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.total >= 60 ? '#67C23A' : '#F56C6C', fontWeight: 'bold' }">{{ row.total ?? '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="grade" label="等级" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="gradeTag(row.grade)" size="small">{{ row.grade || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="semester" label="学期" width="150" />
      </el-table>

      <el-empty v-if="!loading && !scoreList.length" description="暂无成绩数据" />

      <div class="pagination-wrap" v-if="total > 0">
        <el-pagination
          v-model:current-page="page"
          :page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="search"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/userStore'
import ExportBtn from '@/components/common/ExportBtn.vue'
import { formatGrade, getGradeColor } from '@/utils/format'

const userStore = useUserStore()
const loading = ref(false)
const scoreList = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const expandRows = ref([])

const courses = [
  { id: 1, name: 'Web前端开发技术' },
  { id: 2, name: '数据结构与算法' }
]

const dimensions = [
  { key: 'attendance', label: '出勤' },
  { key: 'homework', label: '作业' },
  { key: 'performance', label: '课堂表现' },
  { key: 'experiment', label: '实验' },
  { key: 'quiz', label: '随堂测验' }
]

const filters = reactive({
  course: null,
  semester: '',
  student: ''
})

const mockData = [
  { studentId: '2024001', name: '王小明', course: 'Web前端开发技术', attendance: 95, homework: 85, performance: 78, experiment: 88, quiz: 82, total: 84.4, grade: '良好', semester: '2024-2025学年第二学期' },
  { studentId: '2024002', name: '李小红', course: 'Web前端开发技术', attendance: 98, homework: 92, performance: 88, experiment: 90, quiz: 85, total: 90.0, grade: '优秀', semester: '2024-2025学年第二学期' },
  { studentId: '2024003', name: '张小华', course: 'Web前端开发技术', attendance: 88, homework: 75, performance: 80, experiment: 72, quiz: 78, total: 76.8, grade: '中等', semester: '2024-2025学年第二学期' },
  { studentId: '2024004', name: '刘大伟', course: 'Web前端开发技术', attendance: 70, homework: 65, performance: 68, experiment: 60, quiz: 62, total: 63.6, grade: '及格', semester: '2024-2025学年第二学期' },
  { studentId: '2024005', name: '陈小丽', course: 'Web前端开发技术', attendance: 60, homework: 55, performance: 58, experiment: 50, quiz: 52, total: 53.6, grade: '不及格', semester: '2024-2025学年第二学期' }
]

const exportData = computed(() => scoreList.value)

function gradeTag(grade) {
  const map = { '优秀': 'success', '良好': 'primary', '中等': 'warning', '及格': 'danger', '不及格': 'danger' }
  return map[grade] || 'info'
}

function search() {
  loading.value = true
  setTimeout(() => {
    scoreList.value = mockData
    total.value = mockData.length
    loading.value = false
  }, 300)
}

function onExpand(row, expanded) {
  expandRows.value = expanded ? [row.studentId] : []
}

onMounted(search)
</script>

<style scoped>
.score-query {
  max-width: 1200px;
  margin: 0 auto;
}
.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}
.expand-detail {
  padding: 16px 40px;
}
.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>
