import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginView.vue'),
    meta: { title: '登录', noAuth: true }
  },
  {
    path: '/',
    component: () => import('@/components/layout/AppMain.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },
      {
        path: 'course',
        name: 'CourseList',
        component: () => import('@/views/course/CourseListView.vue'),
        meta: { title: '课程管理', icon: 'Reading' }
      },
      {
        path: 'course/:id',
        name: 'CourseDetail',
        component: () => import('@/views/course/CourseDetailView.vue'),
        meta: { title: '课程详情', hidden: true }
      },
      {
        path: 'score/entry',
        name: 'ScoreEntry',
        component: () => import('@/views/score/ScoreEntryView.vue'),
        meta: { title: '成绩录入', icon: 'EditPen', roles: ['teacher', 'admin'] }
      },
      {
        path: 'score/query',
        name: 'ScoreQuery',
        component: () => import('@/views/score/ScoreQueryView.vue'),
        meta: { title: '成绩查询', icon: 'Search' }
      },
      {
        path: 'score/weight/:courseId',
        name: 'WeightConfig',
        component: () => import('@/views/score/WeightConfigView.vue'),
        meta: { title: '权重配置', hidden: true, roles: ['teacher', 'admin'] }
      },
      {
        path: 'analysis/radar',
        name: 'RadarAnalysis',
        component: () => import('@/views/analysis/RadarAnalysis.vue'),
        meta: { title: '雷达图分析', icon: 'TrendCharts' }
      },
      {
        path: 'analysis/trend',
        name: 'TrendAnalysis',
        component: () => import('@/views/analysis/TrendAnalysis.vue'),
        meta: { title: '趋势分析', icon: 'DataLine' }
      },
      {
        path: 'analysis/class',
        name: 'ClassAnalysis',
        component: () => import('@/views/analysis/ClassAnalysis.vue'),
        meta: { title: '班级分析', icon: 'Histogram' }
      },
      {
        path: 'analysis/report',
        name: 'ReportView',
        component: () => import('@/views/analysis/ReportView.vue'),
        meta: { title: '综合报告', icon: 'Document' }
      },
      {
        path: 'warning',
        name: 'Warning',
        component: () => import('@/views/warning/WarningView.vue'),
        meta: { title: '成绩预警', icon: 'WarningFilled' }
      },
      {
        path: 'system/user',
        name: 'UserManage',
        component: () => import('@/views/system/UserManage.vue'),
        meta: { title: '用户管理', icon: 'UserFilled', roles: ['admin'] }
      },
      {
        path: 'system/log',
        name: 'LogView',
        component: () => import('@/views/system/LogView.vue'),
        meta: { title: '操作日志', icon: 'DocumentCopy', roles: ['admin'] }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  document.title = to.meta.title ? `${to.meta.title} - 平时成绩量化管理与可视化分析系统` : '平时成绩量化管理与可视化分析系统'

  if (to.meta.noAuth) {
    next()
    return
  }

  if (!token) {
    next('/login')
    return
  }

  // 角色权限检查
  if (to.meta.roles) {
    const role = localStorage.getItem('role')
    if (!to.meta.roles.includes(role)) {
      next('/dashboard')
      return
    }
  }

  next()
})

export default router
