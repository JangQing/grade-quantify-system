<template>
  <div class="dashboard">
    <!-- 欢迎语 -->
    <el-card shadow="never" class="welcome-card">
      <div class="welcome-content">
        <div>
          <h2>{{ greeting }}，{{ userStore.username }}！</h2>
          <p class="welcome-text">{{ roleText }}，欢迎使用平时成绩量化管理与可视化分析系统。</p>
        </div>
        <el-icon :size="64" color="#409EFF"><School /></el-icon>
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6" v-for="stat in stats" :key="stat.label">
        <div class="stat-card" :style="{ background: stat.color }">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value">{{ stat.value }}</div>
          <el-icon class="stat-icon"><component :is="stat.icon" /></el-icon>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <ChartCard title="个人综合能力雷达图" height="380px">
          <RadarChart :data="radarData" />
        </ChartCard>
      </el-col>
      <el-col :span="12">
        <ChartCard title="近期成绩趋势" height="380px">
          <LineTrendChart :data="trendData" />
        </ChartCard>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-card shadow="never">
      <template #header>
        <span style="font-weight: 600;">快捷操作</span>
      </template>
      <div class="quick-actions">
        <el-button v-if="userStore.isTeacher" @click="$router.push('/score/entry')" size="large">
          <el-icon><EditPen /></el-icon>录入成绩
        </el-button>
        <el-button @click="$router.push('/analysis/radar')" size="large">
          <el-icon><TrendCharts /></el-icon>查看分析
        </el-button>
        <el-button @click="$router.push('/course')" size="large">
          <el-icon><Reading /></el-icon>课程管理
        </el-button>
        <el-button @click="$router.push('/warning')" size="large" type="danger" plain>
          <el-icon><WarningFilled /></el-icon>预警中心
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { useUserStore } from '@/stores/userStore'
import ChartCard from '@/components/chart/ChartCard.vue'
import RadarChart from '@/components/chart/RadarChart.vue'
import LineTrendChart from '@/components/chart/LineTrendChart.vue'

const userStore = useUserStore()

const hour = new Date().getHours()
const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好'

const roleText = computed(() => {
  const map = { teacher: '您有新的成绩待录入', student: '继续努力，保持进步', admin: '系统运行正常' }
  return map[userStore.role] || '欢迎使用'
})

const stats = reactive([
  { label: '我的课程', value: 3, icon: 'Reading', color: 'linear-gradient(135deg, #667eea, #764ba2)' },
  { label: userStore.isTeacher ? '待录入成绩' : '已完成课程', value: 5, icon: 'EditPen', color: 'linear-gradient(135deg, #f093fb, #f5576c)' },
  { label: '预警学生', value: 2, icon: 'WarningFilled', color: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
  { label: '平均成绩', value: '82.5', icon: 'DataLine', color: 'linear-gradient(135deg, #43e97b, #38f9d7)' }
])

const radarData = [
  { name: '王小明', values: [95, 85, 78, 88, 82] },
  { name: '班级平均', values: [88, 80, 75, 82, 78] }
]

const trendData = {
  dates: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'],
  series: [
    { name: '王小明', data: [78, 82, 80, 85, 88, 86, 90, 92] },
    { name: '班级平均', data: [75, 76, 78, 79, 80, 81, 80, 82] }
  ]
}
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-card {
  margin-bottom: 20px;
}

.welcome-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.welcome-content h2 {
  font-size: 22px;
  color: #303133;
  margin-bottom: 6px;
}

.welcome-text {
  font-size: 14px;
  color: #909399;
}

.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  height: 110px;
  border-radius: 8px;
  padding: 18px 20px;
  color: #fff;
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  margin-top: 8px;
}

.stat-icon {
  position: absolute;
  right: 20px;
  top: 20px;
  font-size: 48px;
  opacity: 0.25;
}

.quick-actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.quick-actions .el-button {
  flex: 1;
  min-width: 120px;
  height: 54px;
  font-size: 15px;
  border-radius: 10px;
}
</style>
