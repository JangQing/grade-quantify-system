<template>
  <div class="report-view">
    <div class="page-header">
      <h2>综合成绩报告</h2>
      <p>生成个人或班级的完整成绩分析报告</p>
    </div>

    <div class="filter-bar">
      <span class="filter-label">报告类型：</span>
      <el-radio-group v-model="reportType">
        <el-radio-button value="personal">个人报告</el-radio-button>
        <el-radio-button value="class">班级报告</el-radio-button>
      </el-radio-group>
      <span class="filter-label" style="margin-left: 16px;">课程：</span>
      <el-select v-model="courseId" placeholder="选择课程">
        <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <span v-if="reportType === 'personal'" class="filter-label">学生：</span>
      <el-select v-if="reportType === 'personal'" v-model="studentId" placeholder="选择学生" style="width: 160px;">
        <el-option v-for="s in students" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-button type="primary" @click="generateReport"><el-icon><Document /></el-icon>生成报告</el-button>
    </div>

    <!-- 个人报告 -->
    <div v-if="reportGenerated">
      <!-- 学生信息 -->
      <el-card shadow="never" class="report-card">
        <template #header>
          <div class="flex-between">
            <span><b>{{ reportType === 'personal' ? studentName : '班级报告' }}</b></span>
            <div>
              <ExportBtn :data="reportData" :filename="`${studentName}_成绩报告`" />
              <el-button class="ml-10" @click="printReport"><el-icon><Printer /></el-icon>打印</el-button>
            </div>
          </div>
        </template>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="学生" v-if="reportType === 'personal'">{{ studentName }}</el-descriptions-item>
              <el-descriptions-item label="课程">{{ courseName }}</el-descriptions-item>
              <el-descriptions-item label="总评">{{ totalScore }}</el-descriptions-item>
              <el-descriptions-item label="等级">
                <el-tag :type="gradeTag" size="small">{{ grade }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="班级排名">{{ rank }}/{{ totalStudents }}</el-descriptions-item>
              <el-descriptions-item label="进步情况">{{ progress }}</el-descriptions-item>
            </el-descriptions>
          </el-col>
          <el-col :span="16">
            <el-row :gutter="16">
              <el-col :span="8" v-for="s in reportStats" :key="s.label">
                <div class="report-stat">
                  <div class="rs-value" :style="{ color: s.color }">{{ s.value }}</div>
                  <div class="rs-label">{{ s.label }}</div>
                </div>
              </el-col>
            </el-row>
          </el-col>
        </el-row>
      </el-card>

      <!-- 图表 -->
      <el-row :gutter="20" class="mt-20">
        <el-col :span="12">
          <ChartCard title="能力维度分析" height="360px">
            <RadarChart :data="radarData" />
          </ChartCard>
        </el-col>
        <el-col :span="12">
          <ChartCard title="成绩趋势" height="360px">
            <LineTrendChart :data="trendData" />
          </ChartCard>
        </el-col>
      </el-row>

      <el-row :gutter="20" class="mt-20">
        <el-col :span="12">
          <ChartCard title="分数段分布" height="320px">
            <BarDistChart :data="distData" />
          </ChartCard>
        </el-col>
        <el-col :span="12">
          <ChartCard title="等级占比" height="320px">
            <PieGradeChart :data="pieData" />
          </ChartCard>
        </el-col>
      </el-row>

      <!-- 考核明细 -->
      <el-card shadow="never" class="mt-20">
        <template #header>考核维度明细</template>
        <el-table :data="dimDetail" border>
          <el-table-column prop="dim" label="考核维度" />
          <el-table-column prop="score" label="得分" width="120" align="center">
            <template #default="{ row }">
              <el-progress :percentage="row.score" :color="row.score >= 80 ? '#67C23A' : row.score >= 60 ? '#E6A23C' : '#F56C6C'" />
            </template>
          </el-table-column>
          <el-table-column prop="weight" label="权重" width="80" align="center" />
          <el-table-column prop="comment" label="评语" />
        </el-table>
      </el-card>
    </div>

    <el-empty v-else>
      <template #description>
        <span>请选择报告类型并点击"生成报告"</span>
      </template>
    </el-empty>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ChartCard from '@/components/chart/ChartCard.vue'
import RadarChart from '@/components/chart/RadarChart.vue'
import LineTrendChart from '@/components/chart/LineTrendChart.vue'
import BarDistChart from '@/components/chart/BarDistChart.vue'
import PieGradeChart from '@/components/chart/PieGradeChart.vue'
import ExportBtn from '@/components/common/ExportBtn.vue'

const reportType = ref('personal')
const courseId = ref(1)
const studentId = ref('2024001')
const reportGenerated = ref(false)

const courses = [{ id: 1, name: 'Web前端开发技术' }, { id: 2, name: '数据结构与算法' }]
const students = [
  { id: '2024001', name: '王小明' }, { id: '2024002', name: '李小红' },
  { id: '2024003', name: '张小华' }, { id: '2024004', name: '刘大伟' }, { id: '2024005', name: '陈小丽' }
]

const courseName = computed(() => courses.find(c => c.id === courseId.value)?.name || '')
const studentName = computed(() => students.find(s => s.id === studentId.value)?.name || '')
const totalScore = ref(84)
const grade = ref('良好')
const rank = ref(5)
const totalStudents = ref(32)
const progress = ref('较上学期进步 3 名')

const gradeTag = computed(() => {
  const map = { '优秀': 'success', '良好': 'primary', '中等': 'warning', '及格': 'danger', '不及格': 'danger' }
  return map[grade.value] || 'info'
})

const reportStats = [
  { label: '最高分', value: 92, color: '#67C23A' },
  { label: '平均分', value: 83.5, color: '#409EFF' },
  { label: '最低分', value: 72, color: '#F56C6C' }
]

const radarData = [
  { name: '王小明', values: [95, 85, 78, 88, 82], color: '#409EFF' },
  { name: '班级平均', values: [88, 80, 75, 82, 78], color: '#C0C4CC' }
]

const trendData = {
  dates: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'],
  series: [
    { name: '王小明', data: [78, 82, 80, 85, 88, 86, 90, 92] },
    { name: '班级平均', data: [75, 76, 78, 79, 80, 81, 80, 82], showAverage: false }
  ]
}

const distData = [
  { range: '0-59', count: 2 }, { range: '60-69', count: 4 },
  { range: '70-79', count: 8 }, { range: '80-89', count: 12 }, { range: '90-100', count: 6 }
]

const pieData = [
  { name: '优秀', value: 6 }, { name: '良好', value: 12 },
  { name: '中等', value: 8 }, { name: '及格', value: 4 }, { name: '不及格', value: 2 }
]

const dimDetail = [
  { dim: '出勤率', score: 95, weight: '10%', comment: '全勤' },
  { dim: '作业完成度', score: 85, weight: '30%', comment: '完成质量良好' },
  { dim: '课堂表现', score: 78, weight: '20%', comment: '互动积极性有待提高' },
  { dim: '实验操作', score: 88, weight: '20%', comment: '动手能力强' },
  { dim: '随堂测验', score: 82, weight: '20%', comment: '基础扎实' }
]

const reportData = computed(() => dimDetail.map(d => ({ 考核维度: d.dim, 得分: d.score, 权重: d.weight, 评语: d.comment })))

function generateReport() {
  reportGenerated.value = true
}

function printReport() {
  window.print()
}
</script>

<style scoped>
.report-view {
  max-width: 1200px;
  margin: 0 auto;
}
.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}
.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.report-card {
  margin-bottom: 20px;
}
.report-stat {
  text-align: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}
.rs-value {
  font-size: 28px;
  font-weight: bold;
}
.rs-label {
  font-size: 13px;
  color: #909399;
  margin-top: 6px;
}
.mt-20 { margin-top: 20px; }
.ml-10 { margin-left: 10px; }

@media print {
  .filter-bar, .page-header, .el-button { display: none; }
}
</style>
