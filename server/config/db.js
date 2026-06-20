/**
 * 内存数据库 - 模拟数据存储
 * 实际项目可替换为 MySQL/MongoDB
 */

// ============ 工具函数 ============
function findById(arr, id) {
  return arr.find(item => item.id === Number(id) || item.id === id)
}

function generateId(arr) {
  return arr.length > 0 ? Math.max(...arr.map(i => i.id)) + 1 : 1
}

function paginate(arr, page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize
  const list = arr.slice(start, start + pageSize)
  return { list, total: arr.length, page, pageSize }
}

// ============ 种子数据 ============
const users = [
  { id: 1, username: 'admin', password: 'admin123', name: '系统管理员', role: 'admin', email: 'admin@school.edu.cn', status: '启用', createdAt: '2024-09-01' },
  { id: 2, username: 'teacher1', password: '123456', name: '张教授', role: 'teacher', email: 'zhang@school.edu.cn', status: '启用', createdAt: '2024-09-01' },
  { id: 3, username: 'teacher2', password: '123456', name: '李老师', role: 'teacher', email: 'li@school.edu.cn', status: '禁用', createdAt: '2024-08-20' },
  { id: 4, username: 'student1', password: '123456', name: '王小明', role: 'student', email: 'wangxm@school.edu.cn', status: '启用', createdAt: '2024-09-05' },
  { id: 5, username: 'student2', password: '123456', name: '李小红', role: 'student', email: 'lixh@school.edu.cn', status: '启用', createdAt: '2024-09-05' },
  { id: 6, username: 'student3', password: '123456', name: '张小华', role: 'student', email: 'zhangxh@school.edu.cn', status: '启用', createdAt: '2024-09-05' },
  { id: 7, username: 'student4', password: '123456', name: '刘大伟', role: 'student', email: 'liudw@school.edu.cn', status: '启用', createdAt: '2024-09-05' },
  { id: 8, username: 'student5', password: '123456', name: '陈小丽', role: 'student', email: 'chenxl@school.edu.cn', status: '启用', createdAt: '2024-09-05' }
]

const courses = [
  { id: 1, name: 'Web前端开发技术', teacherId: 2, teacher: '张教授', semester: '2024-2025学年第二学期', studentCount: 32, status: '进行中', description: '本课程主要讲授HTML5、CSS3、JavaScript以及Vue.js框架等前端开发技术。' },
  { id: 2, name: '数据结构与算法', teacherId: 2, teacher: '张教授', semester: '2024-2025学年第二学期', studentCount: 28, status: '进行中', description: '本课程主要讲授线性表、树、图等数据结构及经典算法。' },
  { id: 3, name: '数据库原理与应用', teacherId: 3, teacher: '李老师', semester: '2024-2025学年第一学期', studentCount: 35, status: '已结束', description: '' },
  { id: 4, name: '软件工程', teacherId: 3, teacher: '王老师', semester: '2024-2025学年第二学期', studentCount: 30, status: '进行中', description: '' }
]

// 课程-学生关联
const courseStudents = [
  { courseId: 1, studentId: 4 }, { courseId: 1, studentId: 5 }, { courseId: 1, studentId: 6 },
  { courseId: 1, studentId: 7 }, { courseId: 1, studentId: 8 },
  { courseId: 2, studentId: 4 }, { courseId: 2, studentId: 5 }, { courseId: 2, studentId: 6 },
  { courseId: 2, studentId: 7 }, { courseId: 2, studentId: 8 }
]

// 成绩数据
const scores = [
  { id: 1, studentId: 4, courseId: 1, attendance: 95, homework: 85, performance: 78, experiment: 88, quiz: 82, total: 84.4, grade: '良好', semester: '2024-2025学年第二学期' },
  { id: 2, studentId: 5, courseId: 1, attendance: 98, homework: 92, performance: 88, experiment: 90, quiz: 85, total: 90.0, grade: '优秀', semester: '2024-2025学年第二学期' },
  { id: 3, studentId: 6, courseId: 1, attendance: 88, homework: 75, performance: 80, experiment: 72, quiz: 78, total: 76.8, grade: '中等', semester: '2024-2025学年第二学期' },
  { id: 4, studentId: 7, courseId: 1, attendance: 70, homework: 65, performance: 68, experiment: 60, quiz: 62, total: 63.6, grade: '及格', semester: '2024-2025学年第二学期' },
  { id: 5, studentId: 8, courseId: 1, attendance: 60, homework: 55, performance: 58, experiment: 50, quiz: 52, total: 53.6, grade: '不及格', semester: '2024-2025学年第二学期' },
  { id: 6, studentId: 4, courseId: 2, attendance: 92, homework: 80, performance: 75, experiment: 85, quiz: 78, total: 80.4, grade: '良好', semester: '2024-2025学年第二学期' },
  { id: 7, studentId: 5, courseId: 2, attendance: 95, homework: 90, performance: 85, experiment: 88, quiz: 82, total: 87.4, grade: '良好', semester: '2024-2025学年第二学期' }
]

// 权重配置
const weightConfigs = [
  {
    courseId: 1,
    dimensions: [
      { name: '出勤', key: 'attendance', weight: 10 },
      { name: '作业', key: 'homework', weight: 30 },
      { name: '课堂表现', key: 'performance', weight: 20 },
      { name: '实验', key: 'experiment', weight: 20 },
      { name: '随堂测验', key: 'quiz', weight: 20 }
    ]
  },
  {
    courseId: 2,
    dimensions: [
      { name: '出勤', key: 'attendance', weight: 10 },
      { name: '作业', key: 'homework', weight: 30 },
      { name: '课堂表现', key: 'performance', weight: 20 },
      { name: '实验', key: 'experiment', weight: 20 },
      { name: '随堂测验', key: 'quiz', weight: 20 }
    ]
  }
]

// 操作日志
const logs = [
  { id: 1, time: '2024-12-20 09:15:30', userId: 1, user: 'admin', type: '用户操作', detail: '新增用户 teacher3', ip: '192.168.1.100' },
  { id: 2, time: '2024-12-20 08:30:12', userId: 2, user: 'teacher1', type: '成绩操作', detail: '导入 Web前端开发技术 成绩（30条）', ip: '192.168.1.101' }
]

// 成绩趋势数据
const trendRecords = [
  { id: 1, studentId: 4, courseId: 1, date: '2024-09-10', type: '作业1', score: 78 },
  { id: 2, studentId: 4, courseId: 1, date: '2024-09-24', type: '作业2', score: 82 },
  { id: 3, studentId: 4, courseId: 1, date: '2024-10-08', type: '随堂测验1', score: 80 },
  { id: 4, studentId: 4, courseId: 1, date: '2024-10-22', type: '作业3', score: 85 },
  { id: 5, studentId: 4, courseId: 1, date: '2024-11-05', type: '期中测验', score: 88 },
  { id: 6, studentId: 4, courseId: 1, date: '2024-11-19', type: '作业4', score: 86 },
  { id: 7, studentId: 4, courseId: 1, date: '2024-12-03', type: '实验考核', score: 90 },
  { id: 8, studentId: 4, courseId: 1, date: '2024-12-17', type: '期末项目', score: 92 },
  { id: 9, studentId: 5, courseId: 1, date: '2024-09-10', type: '作业1', score: 85 },
  { id: 10, studentId: 5, courseId: 1, date: '2024-09-24', type: '作业2', score: 88 },
  { id: 11, studentId: 5, courseId: 1, date: '2024-10-08', type: '随堂测验1', score: 90 },
  { id: 12, studentId: 5, courseId: 1, date: '2024-10-22', type: '作业3', score: 87 },
  { id: 13, studentId: 5, courseId: 1, date: '2024-11-05', type: '期中测验', score: 92 },
  { id: 14, studentId: 5, courseId: 1, date: '2024-11-19', type: '作业4', score: 95 },
  { id: 15, studentId: 5, courseId: 1, date: '2024-12-03', type: '实验考核', score: 91 },
  { id: 16, studentId: 5, courseId: 1, date: '2024-12-17', type: '期末项目', score: 94 }
]

function calcGrade(total) {
  if (total >= 90) return '优秀'
  if (total >= 80) return '良好'
  if (total >= 70) return '中等'
  if (total >= 60) return '及格'
  return '不及格'
}

function calcWeightedScore(details, courseId) {
  const config = weightConfigs.find(c => c.courseId === courseId)
  if (!config) return 0
  let total = 0
  for (const dim of config.dimensions) {
    const score = details[dim.key] || 0
    total += score * dim.weight / 100
  }
  return Math.round(total * 100) / 100
}

module.exports = {
  users, courses, courseStudents, scores, weightConfigs, logs, trendRecords,
  findById, generateId, paginate, calcGrade, calcWeightedScore
}
