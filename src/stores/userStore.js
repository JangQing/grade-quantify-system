import { defineStore } from 'pinia'
import { login as loginApi, getUserInfo, logout as logoutApi } from '@/api/user'
import router from '@/router'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || 'null'),
    role: localStorage.getItem('role') || ''
  }),

  getters: {
    isLoggedIn: state => !!state.token,
    isTeacher: state => state.role === 'teacher',
    isStudent: state => state.role === 'student',
    isAdmin: state => state.role === 'admin',
    username: state => state.userInfo?.name || state.userInfo?.username || '',
    userId: state => state.userInfo?.id || ''
  },

  actions: {
    async login(credentials) {
      try {
        const res = await loginApi(credentials)
        this.token = res.token
        this.userInfo = res.userInfo
        this.role = res.userInfo.role
        localStorage.setItem('token', res.token)
        localStorage.setItem('userInfo', JSON.stringify(res.userInfo))
        localStorage.setItem('role', res.userInfo.role)
        return res
      } catch (err) {
        throw err
      }
    },

    async logout() {
      try {
        await logoutApi()
      } catch (e) {
        // ignore
      } finally {
        this.token = ''
        this.userInfo = null
        this.role = ''
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        localStorage.removeItem('role')
        router.push('/login')
      }
    },

    async fetchUserInfo() {
      try {
        const res = await getUserInfo()
        this.userInfo = res
        this.role = res.role
        localStorage.setItem('userInfo', JSON.stringify(res))
        localStorage.setItem('role', res.role)
      } catch (err) {
        this.logout()
      }
    }
  }
})
