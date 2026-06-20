<template>
  <div class="trend-analysis">
    <div class="page-header">
      <h2>成绩趋势分析</h2>
      <p>追踪历次成绩变化趋势，掌握学习动态</p>
    </div>

    <!-- 过滤栏 -->
    <div class="filter-bar">
      <span class="filter-label">课程：</span>
      <el-select v-model="courseId" placeholder="选择课程" @change="loadData">
        <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <span class="filter-label">学生：</span>
      <el-select v-model="studentId" placeholder="选择学生" @change="loadData" style="width: 160px;">
        <el-option v-for="s in students" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
    </div>

    <!-- 趋势图 -->
    <ChartCard title="成绩走势" height="420px">
      <LineTrendChart :data="trendData" />
    </ChartCard>

    <!-- 统计摘要 -->
    <el-row :gutter="20">
      <el-col :span="6" v-for="stat in stats" :key="stat.label">
        <el-card shadow="never" class="stat-item">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 历次成绩明细 -->
    <el-card shadow="never" style="margin-top: 20px;">
      <template #header>历次成绩明细</template>
      <el-table :data="records" stripe>
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="score" label="成绩" width="100" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.score >= 60 ? '#67C23A' : '#F56C6C', fontWeight: 'bold' }">{{ row.score }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import ChartCard from '@/components/chart/ChartCard.vue'
import LineTrendChart from '@/components/chart/LineTrendChart.vue'

const courseId = ref(1)
const studentId = ref('2024001')

const courses = [
  { id: 1, name: 'Web前端开发技术' },
  { id: 2, name: '数据结构与算法' }
]

const students = [
  { id: '2024001', name: '王小明' },
  { id: '2024002', name: '李小红' },
  { id: '2024003', name: '张小华' }
]

const trendData = ref({ dates: [], series: [] })
const records = ref([])

const stats = reactive([
  { label: '最高分', value: 92, color: '#67C23A' },
  { label: '最低分', value: 72, color: '#F56C6C' },
  { label: '平均分', value: 83.5, color: '#409EFF' },
  { label: '标准差', value: 6.8, color: '#E6A23C' }
])

const mockTrendMap = {
  '2024001': {
    dates: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'],
    series: [
      { name: '王小明', data: [78, 82, 80, 85, 88, 86, 90, 92] },
      { name: '班级平均', data: [75, 76, 78, 79, 80, 81, 80, 82], showAverage: false }
    ],
    records: [
      { date: '2024-09-10', type: '作业1', score: 78, remark: '基础较好' },
      { date: '2024-09-24', type: '作业2', score: 82, remark: '有进步' },
      { date: '2024-10-08', type: '随堂测验1', score: 80, remark: '保持稳定' },
      { date: '2024-10-22', type: '作业3', score: 85, remark: '完成度好' },
      { date: '2024-11-05', type: '期中测验', score: 88, remark: '班级第5名' },
      { date: '2024-11-19', type: '作业4', score: 86, remark: '' },
      { date: '2024-12-03', type: '实验考核', score: 90, remark: '优秀' },
      { date: '2024-12-17', type: '期末项目', score: 92, remark: '最佳项目奖' }
    ]
  },
  '2024002': {
    dates: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'],
    series: [
      { name: '李小红', data: [85, 88, 90, 87, 92, 95, 91, 94] },
      { name: '班级平均', data: [75, 76, 78, 79, 80, 81, 80, 82], showAverage: false }
    ],
    records: [
      { date: '2024-09-10', type: '作业1', score: 85, remark: '' },
      { date: '2024-09-24', type: '作业2', score: 88, remark: '' },
      { date: '2024-10-08', type: '随堂测验1', score: 90, remark: '满分' },
      { date: '2024-10-22', type: '作业3', score: 87, remark: '' },
      { date: '2024-11-05', type: '期中测验', score: 92, remark: '班级第1名' },
      { date: '2024-11-19', type: '作业4', score: 95, remark: '优秀' },
      { date: '2024-12-03', type: '实验考核', score: 91, remark: '' },
      { date: '2024-12-17', type: '期末项目', score: 94, remark: '优秀' }
    ]
  }
}

function loadData() {
  const data = mockTrendMap[studentId.value]
  if (data) {
    trendData.value = data
    records.value = data.records
    // 更新统计
    const scores = data.records.map(r => r.score)
    stats[0].value = Math.max(...scores)
    stats[1].value = Math.min(...scores)
    stats[2].value = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
  }
}

onMounted(loadData)
</script>

<style scoped>
.trend-analysis {
  max-width: 1000px;
  margin: 0 auto;
}
.filter-label {
  color: #606266;
  white-space: nowrap;
}
.stat-item {
  text-align: center;
  padding: 8px;
  margin-bottom: 20px;
}
.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}
.stat-value {
  font-size: 28px;
  font-weight: bold;
}
</style>
