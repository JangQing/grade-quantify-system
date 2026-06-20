import { defineStore } from 'pinia'
import {
  getScoreList, submitScore, batchImport,
  getWeightConfig, updateWeightConfig,
  getRadarData, getTrendData,
  getClassDistribution, getGradePieData
} from '@/api/score'

export const useScoreStore = defineStore('score', {
  state: () => ({
    scoreList: [],
    total: 0,
    loading: false,
    currentWeightConfig: null,
    analysisData: {
      radar: null,
      trend: null,
      distribution: null,
      gradePie: null
    }
  }),

  actions: {
    async fetchScores(params = {}) {
      this.loading = true
      try {
        const res = await getScoreList(params)
        this.scoreList = res.list || res
        this.total = res.total || this.scoreList.length
      } catch (err) {
        console.error('获取成绩列表失败:', err)
      } finally {
        this.loading = false
      }
    },

    async saveScore(data) {
      const res = await submitScore(data)
      return res
    },

    async importScores(formData) {
      const res = await batchImport(formData)
      return res
    },

    async fetchWeightConfig(courseId) {
      try {
        const res = await getWeightConfig(courseId)
        this.currentWeightConfig = res
        return res
      } catch (err) {
        console.error('获取权重配置失败:', err)
        return null
      }
    },

    async saveWeightConfig(courseId, data) {
      const res = await updateWeightConfig(courseId, data)
      this.currentWeightConfig = res
      return res
    },

    async fetchRadarData(studentId, courseId) {
      try {
        const res = await getRadarData(studentId, courseId)
        this.analysisData.radar = res
        return res
      } catch (err) {
        console.error('获取雷达图数据失败:', err)
        return null
      }
    },

    async fetchTrendData(studentId, courseId) {
      try {
        const res = await getTrendData(studentId, courseId)
        this.analysisData.trend = res
        return res
      } catch (err) {
        console.error('获取趋势数据失败:', err)
        return null
      }
    },

    async fetchDistribution(courseId) {
      try {
        const res = await getClassDistribution(courseId)
        this.analysisData.distribution = res
        return res
      } catch (err) {
        console.error('获取分布数据失败:', err)
        return null
      }
    },

    async fetchGradePie(courseId) {
      try {
        const res = await getGradePieData(courseId)
        this.analysisData.gradePie = res
        return res
      } catch (err) {
        console.error('获取等级占比数据失败:', err)
        return null
      }
    }
  }
})
