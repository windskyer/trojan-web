import request from '@/utils/request'

export function recordVisit(data) {
  return request.post('/analytics/visit', data, { silent: true })
}

export function triggerDailyReport(date, config = {}) {
  return request.post('/analytics/daily-report', { date }, config)
}

export function analyticsOverview(start, end, config = {}) {
  return request.get('/analytics/overview', { ...config, params: { start, end }, silent: true })
}
