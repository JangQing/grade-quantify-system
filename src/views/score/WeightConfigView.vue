<template>
  <div class="weight-config">
    <div class="page-header">
      <h2>权重配置</h2>
      <p>自定义课程平时成绩各维度的权重比例</p>
    </div>

    <!-- 选择课程 -->
    <div class="filter-bar">
      <span class="filter-label">选择课程：</span>
      <el-select v-model="selectedCourse" placeholder="请选择课程" style="width: 250px;" @change="loadConfig">
        <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <el-button @click="applyPreset" :disabled="!selectedCourse">
        <el-icon><CopyDocument /></el-icon>应用预设
      </el-button>
    </div>

    <el-card v-if="selectedCourse" shadow="never">
      <template #header>
        <div class="flex-between">
          <span><b>考核维度权重设置</b></span>
          <span :class="totalWeight === 100 ? 'text-success' : 'text-danger'">
            总权重: {{ totalWeight }}% {{ totalWeight === 100 ? '✓' : '(需等于100%)' }}
          </span>
        </div>
      </template>

      <el-table :data="dimensions" border>
        <el-table-column prop="name" label="考核维度" width="180">
          <template #default="{ row, $index }">
            <el-input v-model="row.name" size="small" style="width: 140px;" />
          </template>
        </el-table-column>
        <el-table-column label="权重 (%)" width="220">
          <template #default="{ row }">
            <div class="weight-slider">
              <el-slider v-model="row.weight" :min="0" :max="50" :step="1" show-input style="width: 150px;" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="进度条">
          <template #default="{ row }">
            <el-progress :percentage="row.weight" :color="weightBarColor(row.weight)" :stroke-width="16" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ $index }">
            <el-button v-if="dimensions.length > 1" type="danger" link @click="removeDim($index)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 12px;">
        <el-button @click="addDim"><el-icon><Plus /></el-icon>添加维度</el-button>
      </div>

      <div style="margin-top: 24px; text-align: center;">
        <el-button type="primary" size="large" @click="saveConfig" :loading="saving" :disabled="totalWeight !== 100">
          <el-icon><Check /></el-icon>保存配置
        </el-button>
      </div>
    </el-card>

    <el-empty v-else description="请先选择课程" />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const selectedCourse = ref(null)
const saving = ref(false)

const courses = [
  { id: 1, name: 'Web前端开发技术' },
  { id: 2, name: '数据结构与算法' }
]

const dimensions = reactive([])

const defaultDims = [
  { name: '出勤', weight: 10 },
  { name: '作业', weight: 30 },
  { name: '课堂表现', weight: 20 },
  { name: '实验', weight: 20 },
  { name: '随堂测验', weight: 20 }
]

const totalWeight = computed(() => dimensions.reduce((s, d) => s + (Number(d.weight) || 0), 0))

const presets = [
  { name: '默认预设（出勤10%+作业30%+课堂20%+实验20%+测验20%）', dims: [...defaultDims] },
  { name: '侧重作业（出勤10%+作业40%+课堂15%+实验20%+测验15%）', dims: [
    { name: '出勤', weight: 10 }, { name: '作业', weight: 40 },
    { name: '课堂表现', weight: 15 }, { name: '实验', weight: 20 }, { name: '随堂测验', weight: 15 }
  ]},
  { name: '侧重实验（出勤10%+作业20%+课堂15%+实验35%+测验20%）', dims: [
    { name: '出勤', weight: 10 }, { name: '作业', weight: 20 },
    { name: '课堂表现', weight: 15 }, { name: '实验', weight: 35 }, { name: '随堂测验', weight: 20 }
  ]}
]

function loadConfig() {
  dimensions.length = 0
  defaultDims.forEach(d => dimensions.push({ ...d }))
}

function addDim() {
  dimensions.push({ name: '新维度', weight: 0 })
}

function removeDim(idx) {
  dimensions.splice(idx, 1)
}

function weightBarColor(w) {
  if (w >= 25) return '#67C23A'
  if (w >= 15) return '#409EFF'
  if (w > 0) return '#E6A23C'
  return '#C0C4CC'
}

function applyPreset() {
  ElMessageBox.select('请选择预设模板', '预设模板', {
    options: presets.map((p, i) => ({ value: i, label: p.name }))
  }).then(idx => {
    dimensions.length = 0
    presets[idx].dims.forEach(d => dimensions.push({ ...d }))
    ElMessage.success('预设已应用')
  }).catch(() => {})
}

function saveConfig() {
  if (totalWeight.value !== 100) {
    ElMessage.warning('总权重必须等于100%')
    return
  }
  saving.value = true
  setTimeout(() => {
    saving.value = false
    ElMessage.success('权重配置保存成功')
  }, 600)
}
</script>

<style scoped>
.weight-config {
  max-width: 900px;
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
.weight-slider {
  display: flex;
  align-items: center;
}
</style>
