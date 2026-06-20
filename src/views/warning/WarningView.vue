<template>
  <div class="warning-view">
    <div class="page-header">
      <h2>成绩预警中心</h2>
      <p>自动监测成绩异常学生，及时发现学习困难</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20">
      <el-col :span="6" v-for="s in warningStats" :key="s.label">
        <div class="stat-card" :style="{ background: s.bg }">
          <div class="stat-label">{{ s.label }}</div>
          <div class="stat-value">{{ s.value }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 过滤栏 -->
    <div class="filter-bar" style="margin-top: 20px;">
      <span class="filter-label">课程：</span>
      <el-select v-model="filters.course" placeholder="全部课程" clearable>
        <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <span class="filter-label">预警等级：</span>
      <el-select v-model="filters.level" placeholder="全部等级" clearable style="width: 140px;">
        <el-option label="高危 (&lt;60)" value="high" />
        <el-option label="关注 (60-70)" value="medium" />
      </el-select>
      <span class="filter-label">状态：</span>
      <el-select v-model="filters.status" placeholder="全部状态" clearable style="width: 140px;">
        <el-option label="未处理" value="pending" />
        <el-option label="已关注" value="followed" />
        <el-option label="已处理" value="resolved" />
      </el-select>
      <el-button type="primary" @click="search"><el-icon><Search /></el-icon>筛选</el-button>
      <el-button @click="batchResolve" :disabled="!selected.length">批量标记已处理</el-button>
    </div>

    <!-- 预警列表 -->
    <el-card shadow="never">
      <el-table
        :data="warningList"
        v-loading="loading"
        stripe
        @selection-change="onSelectionChange"
        :expand-row-keys="expandRows"
        @expand-change="onExpand"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column type="expand">
          <template #default="{ row }">
            <div style="padding: 16px 40px; height: 260px;">
              <RadarChart
                :data="[{ name: row.name, values: [row.attendance, row.homework, row.performance, row.experiment, row.quiz] }]"
                height="240px"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="studentId" label="学号" width="110" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="course" label="课程" min-width="140" />
        <el-table-column prop="total" label="总评" width="90" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.total >= 60 ? '#67C23A' : '#F56C6C', fontWeight: 'bold' }">{{ row.total }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="预警等级" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.level === '高危' ? 'danger' : 'warning'" size="small" effect="dark">
              <el-icon style="margin-right: 4px;"><WarningFilled /></el-icon>{{ row.level }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="weakDim" label="主要薄弱维度" min-width="150">
          <template #default="{ row }">
            <el-tag v-for="d in (row.weakDim || '')" :key="d" size="small" style="margin-right: 4px;">{{ d }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === '未处理'" size="small" @click="markStatus(row, '已关注')">关注</el-button>
            <el-button v-if="row.status !== '已处理'" size="small" type="success" @click="markStatus(row, '已处理')">处理</el-button>
            <el-button size="small" type="primary" link @click="viewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && !warningList.length" description="暂无预警，继续保持！" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import RadarChart from '@/components/chart/RadarChart.vue'

const loading = ref(false)
const selected = ref([])
const expandRows = ref([])
const warningList = ref([])

const courses = [
  { id: 1, name: 'Web前端开发技术' },
  { id: 2, name: '数据结构与算法' }
]

const filters = reactive({
  course: null,
  level: '',
  status: ''
})

const warningStats = [
  { label: '预警总数', value: 4, bg: 'linear-gradient(135deg, #667eea, #764ba2)' },
  { label: '高危学生', value: 2, bg: 'linear-gradient(135deg, #f093fb, #f5576c)' },
  { label: '需关注', value: 2, bg: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
  { label: '已处理', value: 1, bg: 'linear-gradient(135deg, #43e97b, #38f9d7)' }
]

const mockWarnings = [
  { studentId: '2024005', name: '陈小丽', course: 'Web前端开发技术', total: 53.6, level: '高危', weakDim: ['实验', '测验'], status: '未处理', attendance: 60, homework: 55, performance: 58, experiment: 50, quiz: 52 },
  { studentId: '2024008', name: '周明', course: 'Web前端开发技术', total: 58, level: '高危', weakDim: ['实验'], status: '未处理', attendance: 65, homework: 55, performance: 60, experiment: 52, quiz: 58 },
  { studentId: '2024004', name: '刘大伟', course: 'Web前端开发技术', total: 63.6, level: '关注', weakDim: ['实验', '课堂'], status: '未处理', attendance: 70, homework: 65, performance: 68, experiment: 60, quiz: 62 },
  { studentId: '2024007', name: '孙婷婷', course: '数据结构与算法', total: 68, level: '关注', weakDim: ['课堂'], status: '已关注', attendance: 80, homework: 70, performance: 65, experiment: 62, quiz: 68 }
]

function search() {
  loading.value = true
  setTimeout(() => {
    warningList.value = mockWarnings
    loading.value = false
  }, 300)
}

function onSelectionChange(sel) {
  selected.value = sel.map(s => s.studentId)
}

function onExpand(row, expanded) {
  expandRows.value = expanded ? [row.studentId] : []
}

function markStatus(row, status) {
  row.status = status
  ElMessage.success(`已将 ${row.name} 标记为"${status}"`)
}

function batchResolve() {
  warningList.value.forEach(w => {
    if (selected.value.includes(w.studentId)) {
      w.status = '已处理'
    }
  })
  ElMessage.success(`已批量处理 ${selected.value.length} 条预警`)
  selected.value = []
}

function viewDetail(row) {
  ElMessage.info(`查看 ${row.name} 的详细报告`)
}

function statusType(status) {
  const map = { '未处理': 'danger', '已关注': 'warning', '已处理': 'success' }
  return map[status] || 'info'
}

search()
</script>

<style scoped>
.warning-view {
  max-width: 1200px;
  margin: 0 auto;
}
.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}
.stat-card {
  height: 100px;
  border-radius: 8px;
  padding: 18px 20px;
  color: #fff;
}
</style>
