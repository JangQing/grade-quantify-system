const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()
const PORT = 3000

// ============ 中间件 ============
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')))

// ============ 路由 ============
app.use('/api/users', require('./routes/user'))
app.use('/api/courses', require('./routes/course'))
app.use('/api/scores', require('./routes/score'))
app.use('/api/analysis', require('./routes/analysis'))

// ============ 全局错误处理 ============
app.use((err, req, res, next) => {
  console.error('Server Error:', err)
  res.status(500).json({
    code: 500,
    data: null,
    message: err.message || '服务器内部错误'
  })
})

// ============ 启动 ============
app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════')
  console.log('  平时成绩量化管理与可视化分析系统 - 后端服务')
  console.log(`  运行地址: http://localhost:${PORT}`)
  console.log(`  API 地址: http://localhost:${PORT}/api`)
  console.log('  前端开发: http://localhost:5173')
  console.log('═══════════════════════════════════════════')
  console.log('  演示账号:')
  console.log('    管理员 - admin / admin123')
  console.log('    教师   - teacher1 / 123456')
  console.log('    学生   - student1 / 123456')
  console.log('═══════════════════════════════════════════')
})
