import request from '@/utils/request'

export function recordVisit(data) {
  return request.post('/analytics/visit', data, { silent: true })
}

export function triggerDailyReport(date, config = {}) {
  return request.post('/analytics/daily-report', { date }, config)
}

export function analyticsOverview(start, end, config = {}) {
  const { preset, ...requestConfig } = config
  return request.get('/analytics/overview', { ...requestConfig, params: { start, end, ...(preset ? { preset } : {}) }, silent: true })
}
