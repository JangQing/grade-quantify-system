<template>
  <div class="radar-analysis">
    <div class="page-header">
      <h2>多维能力雷达图分析</h2>
      <p>从多个维度直观展示学生的综合能力分布与对比</p>
    </div>

    <!-- 过滤栏 -->
    <div class="filter-bar">
      <span class="filter-label">课程：</span>
      <el-select v-model="courseId" placeholder="选择课程" @change="loadData">
        <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <span class="filter-label">学生：</span>
      <el-select v-model="studentIds" multiple placeholder="选择学生（可多选）" style="width: 260px;" @change="loadData">
        <el-option v-for="s in students" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
    </div>

    <!-- 雷达图 -->
    <ChartCard title="能力维度雷达图" height="500px">
      <RadarChart :data="radarData" :dimensions="dimensions" />
    </ChartCard>

    <!-- 说明文字 -->
    <el-card shadow="never">
      <div class="analysis-tip">
        <el-icon :size="20" color="#409EFF"><InfoFilled /></el-icon>
        <span>雷达图从"出勤率、作业完成度、课堂表现、实验操作、随堂测验"五个维度展示学生的综合能力分布。
          外圈面积越大表示该维度的得分越高。教师可通过多选学生进行横向对比分析。</span>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ChartCard from '@/components/chart/ChartCard.vue'
import RadarChart from '@/components/chart/RadarChart.vue'

const courseId = ref(1)
const studentIds = ref([])

const courses = [
  { id: 1, name: 'Web前端开发技术' },
  { id: 2, name: '数据结构与算法' }
]

const students = [
  { id: '2024001', name: '王小明' },
  { id: '2024002', name: '李小红' },
  { id: '2024003', name: '张小华' },
  { id: '2024004', name: '刘大伟' },
  { id: '2024005', name: '陈小丽' }
]

const dimensions = [
  { name: '出勤率', max: 100 },
  { name: '作业完成度', max: 100 },
  { name: '课堂表现', max: 100 },
  { name: '实验操作', max: 100 },
  { name: '随堂测验', max: 100 }
]

const radarData = ref([])

const mockRadarMap = {
  '2024001': { name: '王小明', values: [95, 85, 78, 88, 82] },
  '2024002': { name: '李小红', values: [98, 92, 88, 90, 85] },
  '2024003': { name: '张小华', values: [88, 75, 80, 72, 78] },
  '2024004': { name: '刘大伟', values: [70, 65, 68, 60, 62] },
  '2024005': { name: '陈小丽', values: [60, 55, 58, 50, 52] }
}

function loadData() {
  const selected = studentIds.value.length ? studentIds.value : ['2024001']
  radarData.value = selected.map(id => mockRadarMap[id]).filter(Boolean)
  // 同时显示班级平均作为参照
  if (selected.length <= 3) {
    radarData.value.push({
      name: '班级平均',
      values: [88, 80, 75, 82, 78],
      itemStyle: { color: '#909399' }
    })
  }
}

onMounted(() => {
  studentIds.value = ['2024001']
  loadData()
})
</script>

<style scoped>
.radar-analysis {
  max-width: 1000px;
  margin: 0 auto;
}
.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}
.analysis-tip {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #606266;
  font-size: 14px;
  line-height: 1.8;
}
</style>
