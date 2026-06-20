import request from '@/utils/request'

export function login(data) {
  return request.post('/users/login', data)
}

export function logout() {
  return request.post('/users/logout')
}

export function getUserInfo() {
  return request.get('/users/info')
}

export function getUserList(params) {
  return request.get('/users/list', { params })
}

export function createUser(data) {
  return request.post('/users/create', data)
}

export function updateUser(id, data) {
  return request.put(`/users/update/${id}`, data)
}

export function resetPassword(id) {
  return request.put(`/users/reset-password/${id}`)
}

export function toggleUserStatus(id) {
  return request.put(`/users/toggle-status/${id}`)
}
