import { defineStore } from 'pinia'
import { getCourseList, getCourseDetail, createCourse, updateCourse, deleteCourse, getMyCourses } from '@/api/course'

export const useCourseStore = defineStore('course', {
  state: () => ({
    courseList: [],
    currentCourse: null,
    total: 0,
    loading: false
  }),

  actions: {
    async fetchCourses(params = {}) {
      this.loading = true
      try {
        const res = await getCourseList(params)
        this.courseList = res.list || res
        this.total = res.total || this.courseList.length
      } catch (err) {
        console.error('获取课程列表失败:', err)
      } finally {
        this.loading = false
      }
    },

    async fetchMyCourses() {
      this.loading = true
      try {
        const res = await getMyCourses()
        this.courseList = res.list || res
        this.total = res.total || this.courseList.length
      } catch (err) {
        console.error('获取我的课程失败:', err)
      } finally {
        this.loading = false
      }
    },

    async fetchCourseDetail(id) {
      try {
        const res = await getCourseDetail(id)
        this.currentCourse = res
        return res
      } catch (err) {
        console.error('获取课程详情失败:', err)
        return null
      }
    },

    async addCourse(data) {
      const res = await createCourse(data)
      await this.fetchCourses()
      return res
    },

    async editCourse(id, data) {
      const res = await updateCourse(id, data)
      await this.fetchCourses()
      return res
    },

    async removeCourse(id) {
      await deleteCourse(id)
      await this.fetchCourses()
    },

    setCurrentCourse(course) {
      this.currentCourse = course
    }
  }
})
