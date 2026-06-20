const express = require('express')
const router = express.Router()
const {
  users, courses, scores, weightConfigs, trendRecords, courseStudents,
  findById, calcGrade
} = require('../config/db')
const { auth, requireRole } = require('../middleware/auth')

// 获取雷达图数据
router.get('/radar', auth, (req, res) => {
  const { studentId, courseId } = req.query

  const config = weightConfigs.find(c => c.courseId === Number(courseId))
  const dimensions = config ? config.dimensions.map(d => ({ name: d.name, max: 100 })) : []

  const ids = studentId ? [Number(studentId)] : []

  // 班级平均
  const allScores = scores.filter(s => s.courseId === Number(courseId))
  const avg = {}
  if (allScores.length > 0) {
    for (const key of ['attendance', 'homework', 'performance', 'experiment', 'quiz']) {
      avg[key] = Math.round(allScores.reduce((s, o) => s + (o[key] || 0), 0) / allScores.length)
    }
  }

  const students = ids.map(id => {
    const score = scores.find(s => s.studentId === id && s.courseId === Number(courseId))
    const user = users.find(u => u.id === id)
    return score ? {
      name: user ? user.name : '未知',
      values: [score.attendance, score.homework, score.performance, score.experiment, score.quiz]
    } : null
  }).filter(Boolean)

  // 添加班级平均
  if (avg.attendance !== undefined) {
    students.push({
      name: '班级平均',
      values: [avg.attendance, avg.homework, avg.performance, avg.experiment, avg.quiz]
    })
  }

  res.json({
    code: 200,
    data: { dimensions, students },
    message: 'success'
  })
})

// 获取趋势数据
router.get('/trend', auth, (req, res) => {
  const { studentId, courseId } = req.query
  const sid = Number(studentId)
  const cid = Number(courseId)

  const records = trendRecords.filter(r => r.studentId === sid && r.courseId === cid)

  // 班级平均趋势
  const classRecords = trendRecords.filter(r => r.courseId === cid)
  const avgByDate = {}
  classRecords.forEach(r => {
    if (!avgByDate[r.date]) {
      avgByDate[r.date] = { sum: 0, count: 0 }
    }
    avgByDate[r.date].sum += r.score
    avgByDate[r.date].count++
  })

  const student = users.find(u => u.id === sid)
  res.json({
    code: 200,
    data: {
      dates: records.map(r => r.date),
      series: [
        {
          name: student ? student.name : '学生',
          data: records.map(r => r.score)
        },
        {
          name: '班级平均',
          data: Object.values(avgByDate).map(v => Math.round(v.sum / v.count * 10) / 10),
          showAverage: false
        }
      ]
    },
    message: 'success'
  })
})

// 获取班级分布
router.get('/distribution/:courseId', auth, (req, res) => {
  const cid = Number(req.params.courseId)
  const courseScores = scores.filter(s => s.courseId === cid).map(s => s.total)

  const distribution = [
    { range: '0-59', count: 0 },
    { range: '60-69', count: 0 },
    { range: '70-79', count: 0 },
    { range: '80-89', count: 0 },
    { range: '90-100', count: 0 }
  ]

  courseScores.forEach(s => {
    if (s < 60) distribution[0].count++
    else if (s < 70) distribution[1].count++
    else if (s < 80) distribution[2].count++
    else if (s < 90) distribution[3].count++
    else distribution[4].count++
  })

  const avg = courseScores.length ? Math.round(courseScores.reduce((a, b) => a + b, 0) / courseScores.length * 10) / 10 : 0
  const passCount = courseScores.filter(s => s >= 60).length
  const excellenceCount = courseScores.filter(s => s >= 90).length

  res.json({
    code: 200,
    data: {
      distribution,
      stats: {
        avg,
        max: courseScores.length ? Math.max(...courseScores) : 0,
        min: courseScores.length ? Math.min(...courseScores) : 0,
        passRate: courseScores.length ? Math.round(passCount / courseScores.length * 1000) / 10 : 0,
        excellenceRate: courseScores.length ? Math.round(excellenceCount / courseScores.length * 1000) / 10 : 0,
        total: courseScores.length
      }
    },
    message: 'success'
  })
})

// 获取等级占比
router.get('/grade-pie/:courseId', auth, (req, res) => {
  const cid = Number(req.params.courseId)
  const courseScores = scores.filter(s => s.courseId === cid)

  const map = { '优秀': 0, '良好': 0, '中等': 0, '及格': 0, '不及格': 0 }
  courseScores.forEach(s => {
    const g = calcGrade(s.total)
    if (map[g] !== undefined) map[g]++
  })

  const data = Object.entries(map).map(([name, value]) => ({ name, value }))

  res.json({ code: 200, data, message: 'success' })
})

// 获取预警列表
router.get('/warning', auth, (req, res) => {
  const { courseId, level, status } = req.query
  const cid = courseId ? Number(courseId) : null

  let warningScores = scores.filter(s => s.total < 70)
  if (cid) warningScores = warningScores.filter(s => s.courseId === cid)
  if (req.user.role === 'teacher') {
    const myCourseIds = courses.filter(c => c.teacherId === req.user.id).map(c => c.id)
    warningScores = warningScores.filter(s => myCourseIds.includes(s.courseId))
  } else if (req.user.role === 'student') {
    warningScores = warningScores.filter(s => s.studentId === req.user.id)
  }

  const result = warningScores.map(s => {
    const student = users.find(u => u.id === s.studentId)
    const course = courses.find(c => c.id === s.courseId)
    // 找出薄弱维度
    const weakDim = []
    if (s.attendance < 60) weakDim.push('出勤')
    if (s.homework < 60) weakDim.push('作业')
    if (s.performance < 60) weakDim.push('课堂表现')
    if (s.experiment < 60) weakDim.push('实验')
    if (s.quiz < 60) weakDim.push('测验')

    return {
      studentId: '2024' + String(s.studentId).padStart(3, '0'),
      name: student ? student.name : '未知',
      course: course ? course.name : '未知',
      total: s.total,
      level: s.total < 60 ? '高危' : '关注',
      weakDim: weakDim.length ? weakDim : ['综合'],
      status: '未处理',
      attendance: s.attendance,
      homework: s.homework,
      performance: s.performance,
      experiment: s.experiment,
      quiz: s.quiz
    }
  })

  res.json({ code: 200, data: { list: result, total: result.length }, message: 'success' })
})

// 仪表盘统计
router.get('/dashboard-stats', auth, (req, res) => {
  const { role, id } = req.user

  let data = {}

  if (role === 'teacher') {
    const myCourses = courses.filter(c => c.teacherId === id)
    data = {
      courseCount: myCourses.length,
      pendingEntry: myCourses.length,
      warningCount: scores.filter(s =>
        myCourses.map(c => c.id).includes(s.courseId) && s.total < 70
      ).length,
      avgScore: null
    }
  } else if (role === 'student') {
    const myScores = scores.filter(s => s.studentId === id)
    data = {
      courseCount: myScores.length,
      pendingEntry: 0,
      warningCount: myScores.filter(s => s.total < 70).length,
      avgScore: myScores.length
        ? Math.round(myScores.reduce((a, s) => a + s.total, 0) / myScores.length * 10) / 10
        : null
    }
  } else {
    data = {
      courseCount: courses.length,
      pendingEntry: 0,
      warningCount: scores.filter(s => s.total < 70).length,
      avgScore: null
    }
  }

  res.json({ code: 200, data, message: 'success' })
})

module.exports = router
