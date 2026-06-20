const express = require('express')
const router = express.Router()
const { users, findById, generateId, paginate } = require('../config/db')
const { generateToken, auth, requireRole } = require('../middleware/auth')

// 登录
router.post('/login', (req, res) => {
  const { username, password, role } = req.body

  if (!username || !password) {
    return res.json({ code: 400, data: null, message: '请输入用户名和密码' })
  }

  const user = users.find(u =>
    u.username === username &&
    u.password === password &&
    (!role || u.role === role)
  )

  if (!user) {
    return res.json({ code: 400, data: null, message: '用户名或密码错误' })
  }

  if (user.status === '禁用') {
    return res.json({ code: 400, data: null, message: '该账号已被禁用，请联系管理员' })
  }

  const token = generateToken(user)
  const { password: _, ...userInfo } = user

  res.json({
    code: 200,
    data: { token, userInfo },
    message: '登录成功'
  })
})

// 获取当前用户信息
router.get('/info', auth, (req, res) => {
  const { password: _, ...userInfo } = req.user
  res.json({ code: 200, data: userInfo, message: 'success' })
})

// 退出登录
router.post('/logout', auth, (req, res) => {
  res.json({ code: 200, data: null, message: '退出成功' })
})

// 获取用户列表（管理员）
router.get('/list', auth, requireRole('admin'), (req, res) => {
  const { page = 1, pageSize = 10, keyword, role } = req.query

  let filtered = users.map(({ password, ...u }) => u)

  if (keyword) {
    filtered = filtered.filter(u =>
      u.username.includes(keyword) || u.name.includes(keyword)
    )
  }
  if (role) {
    filtered = filtered.filter(u => u.role === role)
  }

  const result = paginate(filtered, Number(page), Number(pageSize))
  res.json({ code: 200, data: result, message: 'success' })
})

// 创建用户
router.post('/create', auth, requireRole('admin'), (req, res) => {
  const { username, name, role, email, password } = req.body

  if (users.find(u => u.username === username)) {
    return res.json({ code: 400, data: null, message: '用户名已存在' })
  }

  const newUser = {
    id: generateId(users),
    username,
    password: password || '123456',
    name: name || username,
    role: role || 'student',
    email: email || '',
    status: '启用',
    createdAt: new Date().toISOString().slice(0, 10)
  }

  users.push(newUser)
  const { password: _, ...userInfo } = newUser

  res.json({ code: 200, data: userInfo, message: '用户创建成功' })
})

// 更新用户
router.put('/update/:id', auth, requireRole('admin'), (req, res) => {
  const user = findById(users, req.params.id)
  if (!user) {
    return res.json({ code: 404, data: null, message: '用户不存在' })
  }

  const { name, email, role } = req.body
  if (name) user.name = name
  if (email) user.email = email
  if (role) user.role = role

  const { password: _, ...userInfo } = user
  res.json({ code: 200, data: userInfo, message: '用户更新成功' })
})

// 重置密码
router.put('/reset-password/:id', auth, requireRole('admin'), (req, res) => {
  const user = findById(users, req.params.id)
  if (!user) {
    return res.json({ code: 404, data: null, message: '用户不存在' })
  }

  user.password = '123456'
  res.json({ code: 200, data: null, message: '密码已重置为 123456' })
})

// 启用/禁用用户
router.put('/toggle-status/:id', auth, requireRole('admin'), (req, res) => {
  const user = findById(users, req.params.id)
  if (!user) {
    return res.json({ code: 404, data: null, message: '用户不存在' })
  }

  user.status = user.status === '启用' ? '禁用' : '启用'
  res.json({ code: 200, data: { status: user.status }, message: `用户已${user.status}` })
})

module.exports = router
