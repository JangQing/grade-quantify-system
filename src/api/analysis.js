import request from '@/utils/request'

export function getRadarData(studentId, courseId) {
  return request.get('/analysis/radar', { params: { studentId, courseId } })
}

export function getTrendData(studentId, courseId) {
  return request.get('/analysis/trend', { params: { studentId, courseId } })
}

export function getClassDistribution(courseId) {
  return request.get(`/analysis/distribution/${courseId}`)
}

export function getGradePieData(courseId) {
  return request.get(`/analysis/grade-pie/${courseId}`)
}

export function getWarningList(params) {
  return request.get('/analysis/warning', { params })
}

export function getDashboardStats() {
  return request.get('/analysis/dashboard-stats')
}
