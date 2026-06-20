/**
 * 格式化工具函数
 */

/**
 * 格式化分数，保留两位小数
 */
export function formatScore(score) {
  if (score === null || score === undefined) return '-'
  return Number(score).toFixed(2)
}

/**
 * 根据分数转换等级
 */
export function formatGrade(score) {
  if (score === null || score === undefined) return '-'
  if (score >= 90) return '优秀'
  if (score >= 80) return '良好'
  if (score >= 70) return '中等'
  if (score >= 60) return '及格'
  return '不及格'
}

/**
 * 根据等级获取颜色
 */
export function getGradeColor(score) {
  if (score === null || score === undefined) return '#909399'
  if (score >= 90) return '#67C23A'
  if (score >= 80) return '#409EFF'
  if (score >= 70) return '#E6A23C'
  if (score >= 60) return '#F56C6C'
  return '#F56C6C'
}

/**
 * 根据分数获取预警等级
 */
export function getWarningLevel(score) {
  if (score === null || score === undefined) return null
  if (score < 60) return '高危'
  if (score < 70) return '关注'
  return null
}

/**
 * 获取预警等级颜色
 */
export function getWarningColor(level) {
  const map = { '高危': '#F56C6C', '关注': '#E6A23C' }
  return map[level] || '#909399'
}

/**
 * 格式化日期
 */
export function formatDate(date, fmt = 'YYYY-MM-DD') {
  if (!date) return '-'
  const d = new Date(date)
  const o = {
    'Y+': d.getFullYear(),
    'M+': d.getMonth() + 1,
    'D+': d.getDate(),
    'H+': d.getHours(),
    'm+': d.getMinutes(),
    's+': d.getSeconds()
  }
  let result = fmt
  for (const [k, v] of Object.entries(o)) {
    const match = new RegExp(`(${k})`).exec(result)
    if (match) {
      const val = String(v).padStart(match[1].length, '0')
      result = result.replace(match[1], val)
    }
  }
  return result
}

/**
 * 计算加权总分
 */
export function calcWeightedScore(details, weights) {
  if (!details || !weights) return 0
  let total = 0
  let totalWeight = 0
  for (const [key, score] of Object.entries(details)) {
    const weight = weights[key] || 0
    total += score * weight / 100
    totalWeight += weight
  }
  return totalWeight > 0 ? Math.round(total * 100) / 100 : 0
}
