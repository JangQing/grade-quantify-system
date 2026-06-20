<template>
  <div class="user-manage">
    <div class="page-header">
      <div>
        <h2>用户管理</h2>
        <p>管理系统中的所有用户账号</p>
      </div>
      <el-button type="primary" @click="showCreate = true"><el-icon><Plus /></el-icon>新增用户</el-button>
    </div>

    <!-- 过滤栏 -->
    <div class="filter-bar">
      <el-input v-model="searchKey" placeholder="搜索用户名或姓名" clearable style="width: 200px;" @change="search" />
      <el-select v-model="roleFilter" placeholder="全部角色" clearable style="width: 140px;" @change="search">
        <el-option label="学生" value="student" />
        <el-option label="教师" value="teacher" />
        <el-option label="管理员" value="admin" />
      </el-select>
      <el-button type="primary" @click="search"><el-icon><Search /></el-icon>搜索</el-button>
    </div>

    <el-card shadow="never">
      <el-table :data="userList" v-loading="loading" stripe>
        <el-table-column prop="id" label="用户ID" width="80" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="role" label="角色" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="roleType(row.role)" size="small">{{ roleName(row.role) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="status" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === '启用' ? 'success' : 'danger'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="120" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button size="small" @click="handleResetPwd(row)">重置密码</el-button>
            <el-button
              size="small"
              :type="row.status === '启用' ? 'warning' : 'success'"
              @click="toggleStatus(row)"
            >
              {{ row.status === '启用' ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && !userList.length" description="暂无用户数据" />

      <div class="pagination-wrap" v-if="total > 0">
        <el-pagination
          v-model:current-page="page"
          :page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="search"
        />
      </div>
    </el-card>

    <!-- 新建/编辑用户对话框 -->
    <el-dialog v-model="showCreate" title="新增用户" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="用户名" required>
          <el-input v-model="form.username" />
        </el-form-item>
        <el-form-item label="姓名" required>
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="角色" required>
          <el-select v-model="form.role" style="width: 100%;">
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="初始密码" required>
          <el-input v-model="form.password" type="password" placeholder="默认: 123456" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreate = false">取消</el-button>
        <el-button type="primary" @click="saveUser">确 定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const searchKey = ref('')
const roleFilter = ref('')
const showCreate = ref(false)
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const userList = ref([])

const form = reactive({
  username: '',
  name: '',
  role: 'student',
  email: '',
  password: '123456'
})

const mockUsers = [
  { id: 1, username: 'admin', name: '系统管理员', role: 'admin', email: 'admin@school.edu.cn', status: '启用', createdAt: '2024-09-01' },
  { id: 2, username: 'teacher1', name: '张教授', role: 'teacher', email: 'zhang@school.edu.cn', status: '启用', createdAt: '2024-09-01' },
  { id: 3, username: 'student1', name: '王小明', role: 'student', email: 'wangxm@school.edu.cn', status: '启用', createdAt: '2024-09-05' },
  { id: 4, username: 'student2', name: '李小红', role: 'student', email: 'lixh@school.edu.cn', status: '启用', createdAt: '2024-09-05' },
  { id: 5, username: 'teacher2', name: '李老师', role: 'teacher', email: 'li@school.edu.cn', status: '禁用', createdAt: '2024-08-20' }
]

function search() {
  loading.value = true
  setTimeout(() => {
    userList.value = mockUsers
    total.value = mockUsers.length
    loading.value = false
  }, 300)
}

function roleName(role) {
  const map = { admin: '管理员', teacher: '教师', student: '学生' }
  return map[role] || role
}

function roleType(role) {
  const map = { admin: 'danger', teacher: 'warning', student: 'primary' }
  return map[role] || 'info'
}

function handleEdit(row) {
  ElMessage.info(`编辑用户: ${row.name}`)
}

function handleResetPwd(row) {
  ElMessage.success(`已重置 ${row.name} 的密码为 123456`)
}

function toggleStatus(row) {
  row.status = row.status === '启用' ? '禁用' : '启用'
  ElMessage.success(`${row.name} 已${row.status}`)
}

function saveUser() {
  ElMessage.success(`用户 ${form.username} 创建成功`)
  showCreate.value = false
}

onMounted(search)
</script>

<style scoped>
.user-manage {
  max-width: 1100px;
  margin: 0 auto;
}
.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>
