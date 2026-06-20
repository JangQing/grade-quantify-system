const express = require('express')
const router = express.Router()
const {
  scores, weightConfigs, users, courses,
  findById, generateId, paginate, calcGrade, calcWeightedScore
} = require('../config/db')
const { auth, requireRole } = require('../middleware/auth')

// 获取成绩列表
router.get('/', auth, (req, res) => {
  const { page = 1, pageSize = 10, courseId, studentId, semester } = req.query

  let filtered = [...scores]

  if (courseId) filtered = filtered.filter(s => s.courseId === Number(courseId))
  if (studentId) filtered = filtered.filter(s => s.studentId === Number(studentId))
  if (semester) filtered = filtered.filter(s => s.semester === semester)

  // 根据角色限制
  if (req.user.role === 'teacher') {
    const myCourseIds = courses.filter(c => c.teacherId === req.user.id).map(c => c.id)
    filtered = filtered.filter(s => myCourseIds.includes(s.courseId))
  } else if (req.user.role === 'student') {
    filtered = filtered.filter(s => s.studentId === req.user.id)
  }

  // 补充姓名和课程名
  const result = filtered.map(s => {
    const student = users.find(u => u.id === s.studentId)
    const course = courses.find(c => c.id === s.courseId)
    return {
      ...s,
      studentId: '2024' + String(s.studentId).padStart(3, '0'),
      name: student ? student.name : '未知',
      course: course ? course.name : '未知'
    }
  })

  const paged = paginate(result, Number(page), Number(pageSize))
  res.json({ code: 200, data: paged, message: 'success' })
})

// 提交/更新成绩
router.post('/', auth, requireRole('teacher', 'admin'), (req, res) => {
  const { studentId, courseId, attendance, homework, performance, experiment, quiz } = req.body

  if (!studentId || !courseId) {
    return res.json({ code: 400, data: null, message: '学生和课程不能为空' })
  }

  const total = calcWeightedScore({ attendance, homework, performance, experiment, quiz }, courseId)
  const grade = calcGrade(total)

  let score = scores.find(s => s.studentId === Number(studentId) && s.courseId === Number(courseId))
  if (score) {
    Object.assign(score, { attendance, homework, performance, experiment, quiz, total, grade })
  } else {
    score = {
      id: generateId(scores),
      studentId: Number(studentId),
      courseId: Number(courseId),
      attendance, homework, performance, experiment, quiz, total, grade,
      semester: '2024-2025学年第二学期'
    }
    scores.push(score)
  }

  res.json({ code: 200, data: score, message: '成绩保存成功' })
})

// 批量导入成绩
router.post('/batch', auth, requireRole('teacher', 'admin'), (req, res) => {
  const { records } = req.body

  if (!records || !records.length) {
    return res.json({ code: 400, data: null, message: '没有数据' })
  }

  let count = 0
  for (const r of records) {
    const total = calcWeightedScore(r, r.courseId)
    const grade = calcGrade(total)
    scores.push({
      id: generateId(scores),
      studentId: Number(r.studentId),
      courseId: Number(r.courseId),
      attendance: r.attendance || 0,
      homework: r.homework || 0,
      performance: r.performance || 0,
      experiment: r.experiment || 0,
      quiz: r.quiz || 0,
      total, grade,
      semester: r.semester || '2024-2025学年第二学期'
    })
    count++
  }

  res.json({ code: 200, data: { count }, message: `成功导入 ${count} 条成绩` })
})

// 获取权重配置
router.get('/weight/:courseId', auth, (req, res) => {
  const config = weightConfigs.find(c => c.courseId === Number(req.params.courseId))
  if (!config) {
    return res.json({ code: 404, data: null, message: '未配置权重' })
  }
  res.json({ code: 200, data: config, message: 'success' })
})

// 保存权重配置
router.put('/weight/:courseId', auth, requireRole('teacher', 'admin'), (req, res) => {
  const courseId = Number(req.params.courseId)
  const { dimensions } = req.body

  if (!dimensions || !dimensions.length) {
    return res.json({ code: 400, data: null, message: '维度数据不能为空' })
  }

  let config = weightConfigs.find(c => c.courseId === courseId)
  if (config) {
    config.dimensions = dimensions
  } else {
    config = { courseId, dimensions }
    weightConfigs.push(config)
  }

  // 重新计算该课程所有成绩
  scores.filter(s => s.courseId === courseId).forEach(s => {
    s.total = calcWeightedScore(s, courseId)
    s.grade = calcGrade(s.total)
  })

  res.json({ code: 200, data: config, message: '权重配置保存成功' })
})

module.exports = router
