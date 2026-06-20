<template>
  <div class="class-analysis">
    <div class="page-header">
      <h2>班级成绩分析</h2>
      <p>多维度分析班级整体成绩分布</p>
    </div>

    <div class="filter-bar">
      <span class="filter-label">课程：</span>
      <el-select v-model="courseId" placeholder="选择课程">
        <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
    </div>

    <!-- 统计概览 -->
    <el-row :gutter="20">
      <el-col :span="6" v-for="s in summary" :key="s.label">
        <div class="stat-card" :style="{ background: s.bg }">
          <div class="stat-label">{{ s.label }}</div>
          <div class="stat-value">{{ s.value }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表双栏 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <ChartCard title="分数段分布" height="380px">
          <BarDistChart :data="distData" />
        </ChartCard>
      </el-col>
      <el-col :span="12">
        <ChartCard title="等级占比" height="380px">
          <PieGradeChart :data="pieData" />
        </ChartCard>
      </el-col>
    </el-row>

    <!-- 班级排名表 -->
    <el-card shadow="never">
      <template #header>班级排名</template>
      <el-table :data="ranking" stripe :default-sort="{ prop: 'total', order: 'descending' }">
        <el-table-column type="index" label="排名" width="70" align="center" />
        <el-table-column prop="studentId" label="学号" width="110" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="total" label="总评" width="90" align="center" sortable>
          <template #default="{ row }">
            <span :style="{ color: gradeColor(row.total), fontWeight: 'bold' }">{{ row.total }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="grade" label="等级" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="gradeType(row.grade)" size="small">{{ row.grade }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="attendance" label="出勤" width="70" align="center" />
        <el-table-column prop="homework" label="作业" width="70" align="center" />
        <el-table-column prop="performance" label="课堂" width="70" align="center" />
        <el-table-column prop="experiment" label="实验" width="70" align="center" />
        <el-table-column prop="quiz" label="测验" width="70" align="center" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ChartCard from '@/components/chart/ChartCard.vue'
import BarDistChart from '@/components/chart/BarDistChart.vue'
import PieGradeChart from '@/components/chart/PieGradeChart.vue'

const courseId = ref(1)

const courses = [
  { id: 1, name: 'Web前端开发技术' },
  { id: 2, name: '数据结构与算法' }
]

const summary = [
  { label: '班级平均分', value: '78.5', bg: 'linear-gradient(135deg, #667eea, #764ba2)' },
  { label: '最高分', value: '95', bg: 'linear-gradient(135deg, #43e97b, #38f9d7)' },
  { label: '及格率', value: '93.8%', bg: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
  { label: '优秀率', value: '18.8%', bg: 'linear-gradient(135deg, #f093fb, #f5576c)' }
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

const ranking = [
  { studentId: '2024002', name: '李小红', total: 92, grade: '优秀', attendance: 98, homework: 92, performance: 88, experiment: 90, quiz: 85 },
  { studentId: '2024001', name: '王小明', total: 88, grade: '良好', attendance: 95, homework: 85, performance: 78, experiment: 88, quiz: 82 },
  { studentId: '2024003', name: '张小华', total: 76, grade: '中等', attendance: 88, homework: 75, performance: 80, experiment: 72, quiz: 78 },
  { studentId: '2024006', name: '赵建国', total: 70, grade: '中等', attendance: 85, homework: 68, performance: 72, experiment: 65, quiz: 70 },
  { studentId: '2024007', name: '孙婷婷', total: 68, grade: '及格', attendance: 80, homework: 70, performance: 65, experiment: 62, quiz: 68 },
  { studentId: '2024004', name: '刘大伟', total: 63, grade: '及格', attendance: 70, homework: 65, performance: 68, experiment: 60, quiz: 62 },
  { studentId: '2024008', name: '周明', total: 58, grade: '不及格', attendance: 65, homework: 55, performance: 60, experiment: 52, quiz: 58 },
  { studentId: '2024005', name: '陈小丽', total: 55, grade: '不及格', attendance: 60, homework: 55, performance: 58, experiment: 50, quiz: 52 }
]

function gradeColor(s) {
  if (s >= 90) return '#67C23A'
  if (s >= 80) return '#409EFF'
  if (s >= 70) return '#E6A23C'
  if (s >= 60) return '#F56C6C'
  return '#F56C6C'
}

function gradeType(g) {
  const map = { '优秀': 'success', '良好': 'primary', '中等': 'warning', '及格': 'danger', '不及格': 'danger' }
  return map[g] || 'info'
}
</script>

<style scoped>
.class-analysis {
  max-width: 1200px;
  margin: 0 auto;
}
.filter-label {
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
