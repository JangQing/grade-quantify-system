const express = require('express')
const router = express.Router()
const { courses, courseStudents, users, scores, findById, generateId, paginate } = require('../config/db')
const { auth, requireRole } = require('../middleware/auth')

// 获取课程列表
router.get('/', auth, (req, res) => {
  const { page = 1, pageSize = 10, keyword, semester, teacherId } = req.query

  let filtered = [...courses]

  if (keyword) {
    const kw = keyword.toLowerCase()
    filtered = filtered.filter(c => c.name.toLowerCase().includes(kw))
  }
  if (semester) {
    filtered = filtered.filter(c => c.semester === semester)
  }
  if (teacherId) {
    filtered = filtered.filter(c => c.teacherId === Number(teacherId))
  }

  const result = paginate(filtered, Number(page), Number(pageSize))
  res.json({ code: 200, data: result, message: 'success' })
})

// 获取我的课程
router.get('/my', auth, (req, res) => {
  const { role, id } = req.user

  let result
  if (role === 'teacher') {
    result = courses.filter(c => c.teacherId === id)
  } else if (role === 'student') {
    const enrolledIds = courseStudents.filter(cs => cs.studentId === id).map(cs => cs.courseId)
    result = courses.filter(c => enrolledIds.includes(c.id))
  } else {
    result = courses
  }

  res.json({ code: 200, data: { list: result, total: result.length }, message: 'success' })
})

// 获取课程详情
router.get('/:id', auth, (req, res) => {
  const course = findById(courses, req.params.id)
  if (!course) {
    return res.json({ code: 404, data: null, message: '课程不存在' })
  }

  // 获取选课学生
  const enrolledIds = courseStudents.filter(cs => cs.courseId === course.id).map(cs => cs.studentId)
  const students = users
    .filter(u => enrolledIds.includes(u.id) && u.role === 'student')
    .map(u => {
      const score = scores.find(s => s.studentId === u.id && s.courseId === course.id)
      return {
        id: u.id,
        studentId: '2024' + String(u.id).padStart(3, '0'),
        name: u.name,
        class: '计科2101',
        totalScore: score ? score.total : null,
        grade: score ? score.grade : null
      }
    })

  res.json({
    code: 200,
    data: { ...course, students },
    message: 'success'
  })
})

// 创建课程
router.post('/', auth, requireRole('teacher', 'admin'), (req, res) => {
  const { name, semester, description } = req.body

  if (!name || !semester) {
    return res.json({ code: 400, data: null, message: '课程名称和学期不能为空' })
  }

  const newCourse = {
    id: generateId(courses),
    name,
    teacherId: req.user.id,
    teacher: req.user.name,
    semester,
    studentCount: 0,
    status: '进行中',
    description: description || ''
  }

  courses.push(newCourse)
  res.json({ code: 200, data: newCourse, message: '课程创建成功' })
})

// 更新课程
router.put('/:id', auth, requireRole('teacher', 'admin'), (req, res) => {
  const course = findById(courses, req.params.id)
  if (!course) {
    return res.json({ code: 404, data: null, message: '课程不存在' })
  }

  const { name, semester, description } = req.body
  if (name) course.name = name
  if (semester) course.semester = semester
  if (description !== undefined) course.description = description

  res.json({ code: 200, data: course, message: '课程更新成功' })
})

// 删除课程
router.delete('/:id', auth, requireRole('teacher', 'admin'), (req, res) => {
  const idx = courses.findIndex(c => c.id === Number(req.params.id))
  if (idx === -1) {
    return res.json({ code: 404, data: null, message: '课程不存在' })
  }

  courses.splice(idx, 1)
  res.json({ code: 200, data: null, message: '课程已删除' })
})

// 学生选课
router.post('/:id/enroll', auth, requireRole('student'), (req, res) => {
  const courseId = Number(req.params.id)
  const course = findById(courses, courseId)

  if (!course) {
    return res.json({ code: 404, data: null, message: '课程不存在' })
  }

  if (courseStudents.find(cs => cs.courseId === courseId && cs.studentId === req.user.id)) {
    return res.json({ code: 400, data: null, message: '已选修该课程' })
  }

  courseStudents.push({ courseId, studentId: req.user.id })
  course.studentCount = courseStudents.filter(cs => cs.courseId === courseId).length

  res.json({ code: 200, data: null, message: '选课成功' })
})

module.exports = router
