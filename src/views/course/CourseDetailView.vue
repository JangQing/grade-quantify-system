<template>
  <div class="course-detail">
    <div class="page-header">
      <div>
        <el-button text @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>返回
        </el-button>
        <h2>{{ course.name || '课程详情' }}</h2>
      </div>
    </div>

    <!-- 课程信息卡片 -->
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="never">
          <template #header>课程信息</template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="课程名称">{{ course.name }}</el-descriptions-item>
            <el-descriptions-item label="授课教师">{{ course.teacher }}</el-descriptions-item>
            <el-descriptions-item label="学期">{{ course.semester }}</el-descriptions-item>
            <el-descriptions-item label="学生人数">{{ course.studentCount }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="course.status === '进行中' ? 'success' : 'info'" size="small">{{ course.status }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="课程描述">{{ course.description || '暂无描述' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card shadow="never">
          <template #header>课程数据概览</template>
          <el-row :gutter="16">
            <el-col :span="8" v-for="stat in courseStats" :key="stat.label">
              <div class="mini-stat">
                <div class="mini-value" :style="{ color: stat.color }">{{ stat.value }}</div>
                <div class="mini-label">{{ stat.label }}</div>
              </div>
            </el-col>
          </el-row>
          <ChartCard title="班级成绩分布" height="260px" style="margin-top: 16px;">
            <BarDistChart :data="distData" />
          </ChartCard>
        </el-card>
      </el-col>
    </el-row>

    <!-- Tab: 学生列表 / 成绩构成 / 成绩分析 -->
    <el-card shadow="never" style="margin-top: 20px;">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="学生列表" name="students">
          <el-table :data="students" stripe>
            <el-table-column prop="id" label="学号" width="100" />
            <el-table-column prop="name" label="姓名" width="120" />
            <el-table-column prop="class" label="班级" width="120" />
            <el-table-column prop="totalScore" label="当前总评" width="120" align="center">
              <template #default="{ row }">
                <span :style="{ color: row.totalScore >= 60 ? '#67C23A' : '#F56C6C', fontWeight: 'bold' }">
                  {{ row.totalScore ?? '-' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="grade" label="等级" width="100" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="gradeType(row.grade)">{{ row.grade || '-' }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!students.length" description="暂无学生" />
        </el-tab-pane>
        <el-tab-pane label="成绩构成" name="weights">
          <div v-if="weightConfig.length">
            <el-table :data="weightConfig" border>
              <el-table-column prop="name" label="考核维度" width="160" />
              <el-table-column prop="weight" label="权重" width="160">
                <template #default="{ row }">{{ row.weight }}%</template>
              </el-table-column>
              <el-table-column label="进度条">
                <template #default="{ row }">
                  <el-progress :percentage="row.weight" :color="weightColor(row.weight)" />
                </template>
              </el-table-column>
              <el-table-column prop="desc" label="说明" />
            </el-table>
          </div>
          <el-empty v-else description="暂未配置成绩权重" />
        </el-tab-pane>
        <el-tab-pane label="成绩分析" name="analysis">
          <el-row :gutter="20">
            <el-col :span="12">
              <ChartCard title="等级占比" height="300px">
                <PieGradeChart :data="pieData" />
              </ChartCard>
            </el-col>
            <el-col :span="12">
              <ChartCard title="分数段分布" height="300px">
                <BarDistChart :data="distData" />
              </ChartCard>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import ChartCard from '@/components/chart/ChartCard.vue'
import BarDistChart from '@/components/chart/BarDistChart.vue'
import PieGradeChart from '@/components/chart/PieGradeChart.vue'

const route = useRoute()
const activeTab = ref('students')

const course = reactive({
  id: route.params.id,
  name: 'Web前端开发技术',
  teacher: '张教授',
  semester: '2024-2025学年第二学期',
  studentCount: 32,
  status: '进行中',
  description: '本课程主要讲授HTML5、CSS3、JavaScript以及Vue.js框架等前端开发技术。'
})

const courseStats = [
  { label: '平均分', value: '78.5', color: '#409EFF' },
  { label: '最高分', value: '95', color: '#67C23A' },
  { label: '及格率', value: '93.8%', color: '#E6A23C' }
]

const students = [
  { id: '2024001', name: '王小明', class: '计科2101', totalScore: 88, grade: '良好' },
  { id: '2024002', name: '李小红', class: '计科2101', totalScore: 92, grade: '优秀' },
  { id: '2024003', name: '张小华', class: '计科2101', totalScore: 75, grade: '中等' },
  { id: '2024004', name: '刘大伟', class: '计科2101', totalScore: 63, grade: '及格' },
  { id: '2024005', name: '陈小丽', class: '计科2101', totalScore: 55, grade: '不及格' }
]

const weightConfig = [
  { name: '出勤率', weight: 10, desc: '按时出勤情况' },
  { name: '作业完成度', weight: 30, desc: '课后作业完成质量' },
  { name: '课堂表现', weight: 20, desc: '课堂互动与表现' },
  { name: '实验操作', weight: 20, desc: '上机实验完成情况' },
  { name: '随堂测验', weight: 20, desc: '阶段性测试成绩' }
]

const distData = [
  { range: '0-59', count: 2 },
  { range: '60-69', count: 4 },
  { range: '70-79', count: 8 },
  { range: '80-89', count: 12 },
  { range: '90-100', count: 6 }
]

const pieData = [
  { name: '优秀', value: 6 },
  { name: '良好', value: 12 },
  { name: '中等', value: 8 },
  { name: '及格', value: 4 },
  { name: '不及格', value: 2 }
]

function gradeType(grade) {
  const map = { '优秀': 'success', '良好': 'primary', '中等': 'warning', '及格': 'danger', '不及格': 'danger' }
  return map[grade] || 'info'
}

function weightColor(w) {
  if (w >= 25) return '#67C23A'
  if (w >= 15) return '#409EFF'
  return '#E6A23C'
}

onMounted(() => {
  // 实际项目中这里调用 store.fetchCourseDetail(route.params.id)
})
</script>

<style scoped>
.course-detail {
  max-width: 1200px;
  margin: 0 auto;
}
.mini-stat {
  text-align: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}
.mini-value {
  font-size: 28px;
  font-weight: bold;
}
.mini-label {
  font-size: 13px;
  color: #909399;
  margin-top: 6px;
}
</style>
