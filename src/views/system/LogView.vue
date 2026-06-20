<template>
  <div class="log-view">
    <div class="page-header">
      <div>
        <h2>操作日志</h2>
        <p>查看系统所有用户的操作记录</p>
      </div>
      <ExportBtn :data="logData" filename="操作日志" />
    </div>

    <!-- 过滤栏 -->
    <div class="filter-bar">
      <span class="filter-label">日期范围：</span>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 260px;"
      />
      <span class="filter-label">操作类型：</span>
      <el-select v-model="typeFilter" placeholder="全部类型" clearable style="width: 140px;">
        <el-option label="登录" value="login" />
        <el-option label="成绩操作" value="score" />
        <el-option label="课程操作" value="course" />
        <el-option label="用户操作" value="user" />
      </el-select>
      <el-button type="primary"><el-icon><Search /></el-icon>查询</el-button>
    </div>

    <el-card shadow="never">
      <el-table :data="logs" stripe>
        <el-table-column prop="time" label="时间" width="160" />
        <el-table-column prop="user" label="用户" width="120" />
        <el-table-column prop="type" label="操作类型" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="logTypeTag(row.type)" size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="detail" label="操作详情" min-width="300" />
        <el-table-column prop="ip" label="IP地址" width="140" />
      </el-table>

      <el-empty v-if="!logs.length" description="暂无日志记录" />

      <div class="pagination-wrap">
        <el-pagination :total="100" layout="total, prev, pager, next" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ExportBtn from '@/components/common/ExportBtn.vue'

const dateRange = ref([])
const typeFilter = ref('')

const logs = ref([
  { time: '2024-12-20 09:15:30', user: 'admin', type: '用户操作', detail: '新增用户 teacher3（李教授）', ip: '192.168.1.100' },
  { time: '2024-12-20 08:30:12', user: 'teacher1', type: '成绩操作', detail: '导入 Web前端开发技术 成绩（30条）', ip: '192.168.1.101' },
  { time: '2024-12-19 16:45:08', user: 'teacher1', type: '课程操作', detail: '修改课程 "数据结构与算法" 信息', ip: '192.168.1.101' },
  { time: '2024-12-19 14:20:33', user: 'teacher1', type: '成绩操作', detail: '保存 Web前端开发技术 成绩录入', ip: '192.168.1.101' },
  { time: '2024-12-19 10:05:18', user: 'student1', type: '登录', detail: '学生登录系统', ip: '192.168.1.102' },
  { time: '2024-12-18 22:10:45', user: 'student2', type: '登录', detail: '学生登录系统查看成绩', ip: '192.168.1.103' },
  { time: '2024-12-18 16:30:22', user: 'admin', type: '用户操作', detail: '禁用用户 teacher2（李老师）', ip: '192.168.1.100' },
  { time: '2024-12-18 11:00:00', user: 'teacher1', type: '成绩操作', detail: '配置 Web前端开发技术 成绩权重', ip: '192.168.1.101' }
])

const logData = logs.value

function logTypeTag(type) {
  const map = { '登录': 'success', '成绩操作': 'primary', '课程操作': 'warning', '用户操作': 'danger' }
  return map[type] || 'info'
}
</script>

<style scoped>
.log-view {
  max-width: 1100px;
  margin: 0 auto;
}
.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}
.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>
