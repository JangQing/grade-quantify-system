const jwt = require('jsonwebtoken')
const { users } = require('../config/db')

const JWT_SECRET = 'grade-quantify-secret-key'
const JWT_EXPIRES = '7d'

/**
 * 生成 JWT Token
 */
function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  )
}

/**
 * 认证中间件 - 必须登录
 */
function auth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, data: null, message: '未授权，请先登录' })
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    const user = users.find(u => u.id === decoded.id)
    if (!user) {
      return res.status(401).json({ code: 401, data: null, message: '用户不存在' })
    }
    req.user = user
    next()
  } catch (err) {
    return res.status(401).json({ code: 401, data: null, message: 'Token无效或已过期' })
  }
}

/**
 * 可选认证 - 有token则解析，无token不拦截
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1]
      const decoded = jwt.verify(token, JWT_SECRET)
      req.user = users.find(u => u.id === decoded.id)
    } catch (e) {
      // ignore
    }
  }
  next()
}

/**
 * 角色校验
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ code: 401, data: null, message: '未授权' })
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ code: 403, data: null, message: '权限不足' })
    }
    next()
  }
}

module.exports = { generateToken, auth, optionalAuth, requireRole }
