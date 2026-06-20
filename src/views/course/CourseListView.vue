<template>
  <div class="course-list">
    <div class="page-header">
      <div>
        <h2>课程管理</h2>
        <p>管理您的所有课程及选课学生</p>
      </div>
      <el-button v-if="userStore.isTeacher" type="primary" @click="showCreate = true">
        <el-icon><Plus /></el-icon>新建课程
      </el-button>
    </div>

    <!-- 过滤栏 -->
    <div class="filter-bar">
      <el-input v-model="filters.keyword" placeholder="搜索课程名称" clearable @change="search" />
      <el-select v-model="filters.semester" placeholder="选择学期" clearable @change="search">
        <el-option label="2024-2025学年第一学期" value="2024-2025-1" />
        <el-option label="2024-2025学年第二学期" value="2024-2025-2" />
        <el-option label="2025-2026学年第一学期" value="2025-2026-1" />
      </el-select>
      <el-button @click="search" type="primary"><el-icon><Search /></el-icon>搜索</el-button>
    </div>

    <!-- 课程表格 -->
    <el-card shadow="never">
      <el-table :data="courseList" v-loading="loading" stripe @row-click="goDetail" style="cursor: pointer;">
        <el-table-column prop="name" label="课程名称" min-width="180" />
        <el-table-column prop="teacher" label="授课教师" width="120" />
        <el-table-column prop="semester" label="学期" width="180" />
        <el-table-column prop="studentCount" label="学生人数" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === '进行中' ? 'success' : 'info'" size="small">
              {{ row.status || '进行中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click.stop="$router.push(`/course/${row.id}`)">详情</el-button>
            <el-button v-if="userStore.isTeacher" size="small" type="primary" @click.stop="handleEdit(row)">编辑</el-button>
            <el-popconfirm v-if="userStore.isTeacher" title="确定删除此课程？" @confirm.stop="handleDelete(row.id)">
              <template #reference>
                <el-button size="small" type="danger" @click.stop>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空状态 -->
      <el-empty v-if="!loading && !courseList.length" description="暂无课程数据" />

      <!-- 分页 -->
      <div class="pagination-wrap" v-if="total > 0">
        <el-pagination
          v-model:current-page="page"
          :page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <!-- 新建课程对话框 -->
    <el-dialog v-model="showCreate" title="新建课程" width="500px">
      <el-form :model="courseForm" label-width="100px">
        <el-form-item label="课程名称" required>
          <el-input v-model="courseForm.name" placeholder="请输入课程名称" />
        </el-form-item>
        <el-form-item label="学期" required>
          <el-select v-model="courseForm.semester" placeholder="选择学期" style="width: 100%;">
            <el-option label="2024-2025学年第一学期" value="2024-2025-1" />
            <el-option label="2024-2025学年第二学期" value="2024-2025-2" />
          </el-select>
        </el-form-item>
        <el-form-item label="课程描述">
          <el-input v-model="courseForm.description" type="textarea" :rows="3" placeholder="可选" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreate = false">取消</el-button>
        <el-button type="primary" @click="createCourse" :loading="saving">确定创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const courseList = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const showCreate = ref(false)
const saving = ref(false)

const filters = reactive({
  keyword: '',
  semester: ''
})

const courseForm = reactive({
  name: '',
  semester: '',
  description: ''
})

// 模拟数据
const mockCourses = [
  { id: 1, name: 'Web前端开发技术', teacher: '张教授', semester: '2024-2025学年第二学期', studentCount: 32, status: '进行中' },
  { id: 2, name: '数据结构与算法', teacher: '张教授', semester: '2024-2025学年第二学期', studentCount: 28, status: '进行中' },
  { id: 3, name: '数据库原理与应用', teacher: '李老师', semester: '2024-2025学年第一学期', studentCount: 35, status: '已结束' },
  { id: 4, name: '软件工程', teacher: '王老师', semester: '2024-2025学年第二学期', studentCount: 30, status: '进行中' }
]

function fetchData() {
  loading.value = true
  setTimeout(() => {
    courseList.value = mockCourses
    total.value = mockCourses.length
    loading.value = false
  }, 300)
}

function search() {
  page.value = 1
  fetchData()
}

function goDetail(row) {
  router.push(`/course/${row.id}`)
}

function handleEdit(row) {
  ElMessage.info('编辑功能待实现')
}

function handleDelete(id) {
  mockCourses.splice(mockCourses.findIndex(c => c.id === id), 1)
  fetchData()
  ElMessage.success('课程已删除')
}

function createCourse() {
  if (!courseForm.name || !courseForm.semester) {
    ElMessage.warning('请填写课程名称和学期')
    return
  }
  saving.value = true
  const newId = Math.max(...mockCourses.map(c => c.id)) + 1
  mockCourses.push({
    id: newId,
    name: courseForm.name,
    teacher: userStore.username || '新教师',
    semester: courseForm.semester,
    studentCount: 0,
    status: '进行中'
  })
  setTimeout(() => {
    saving.value = false
    showCreate.value = false
    courseForm.name = ''
    courseForm.semester = ''
    courseForm.description = ''
    fetchData()
    ElMessage.success('课程创建成功')
  }, 500)
}

onMounted(fetchData)
</script>

<style scoped>
.course-list {
  max-width: 1200px;
  margin: 0 auto;
}
.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding: 10px 0;
}
</style>
