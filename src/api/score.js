import request from '@/utils/request'

export function getScoreList(params) {
  return request.get('/scores', { params })
}

export function getScoreDetail(id) {
  return request.get(`/scores/${id}`)
}

export function submitScore(data) {
  return request.post('/scores', data)
}

export function batchImport(data) {
  return request.post('/scores/batch', data)
}

export function getWeightConfig(courseId) {
  return request.get(`/scores/weight/${courseId}`)
}

export function updateWeightConfig(courseId, data) {
  return request.put(`/scores/weight/${courseId}`, data)
}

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
