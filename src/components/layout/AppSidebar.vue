<template>
  <div class="sidebar-container" :class="{ collapse: isCollapse }">
    <el-menu
      :default-active="activeMenu"
      :collapse="isCollapse"
      :unique-opened="true"
      :collapse-transition="false"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
      router
    >
      <el-menu-item index="/dashboard">
        <el-icon><HomeFilled /></el-icon>
        <template #title>首页</template>
      </el-menu-item>

      <el-menu-item index="/course">
        <el-icon><Reading /></el-icon>
        <template #title>课程管理</template>
      </el-menu-item>

      <el-sub-menu index="score" v-if="showScoreMenu">
        <template #title>
          <el-icon><EditPen /></el-icon>
          <span>成绩管理</span>
        </template>
        <el-menu-item index="/score/entry" v-if="isTeacher">成绩录入</el-menu-item>
        <el-menu-item index="/score/query">成绩查询</el-menu-item>
        <el-menu-item index="/score/weight" v-if="isTeacher">权重配置</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="analysis">
        <template #title>
          <el-icon><TrendCharts /></el-icon>
          <span>数据分析</span>
        </template>
        <el-menu-item index="/analysis/radar">雷达图分析</el-menu-item>
        <el-menu-item index="/analysis/trend">趋势分析</el-menu-item>
        <el-menu-item index="/analysis/class">班级分析</el-menu-item>
        <el-menu-item index="/analysis/report">综合报告</el-menu-item>
      </el-sub-menu>

      <el-menu-item index="/warning">
        <el-icon><WarningFilled /></el-icon>
        <template #title>成绩预警</template>
      </el-menu-item>

      <el-sub-menu index="system" v-if="isAdmin">
        <template #title>
          <el-icon><Setting /></el-icon>
          <span>系统管理</span>
        </template>
        <el-menu-item index="/system/user">用户管理</el-menu-item>
        <el-menu-item index="/system/log">操作日志</el-menu-item>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const route = useRoute()
const userStore = useUserStore()

defineProps({
  isCollapse: { type: Boolean, default: false }
})

const isTeacher = computed(() => userStore.isTeacher)
const isAdmin = computed(() => userStore.isAdmin)

const showScoreMenu = computed(() => isTeacher.value || userStore.isStudent || isAdmin.value)

const activeMenu = computed(() => {
  const { path } = route
  // 对于权重配置路由，高亮父级菜单
  if (path.startsWith('/score/weight')) return '/score/weight'
  if (path.startsWith('/score')) return path
  return path
})
</script>

<style scoped>
.sidebar-container {
  width: var(--sidebar-width);
  height: calc(100vh - var(--header-height));
  background: var(--sidebar-bg);
  overflow-y: auto;
  overflow-x: hidden;
  transition: width 0.3s;
  flex-shrink: 0;
}

.sidebar-container.collapse {
  width: var(--sidebar-collapse-width);
}

.sidebar-container .el-menu {
  border-right: none;
}

.el-menu--vertical {
  --el-menu-bg-color: #304156;
}
</style>
