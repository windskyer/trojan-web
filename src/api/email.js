import request from '@/utils/request'

/** 发送邮箱验证码 */
export function sendCode(data) {
  return request.post(`/trojan/user/send-code`, data)
}

export function generateOrder(data) {
  return request.post(`/trojan/user/generate-order`, data)
}

export function orderStatus(data) {
  return request.post(`/trojan/user/order-status`, data)
}

export function sendResetPasswordLink(data) {
  return request.post(`/trojan/user/send-reset-password-link`, data)
}

export function resetPasswordByToken(data) {
  return request.post(`/trojan/user/reset-password-by-token`, data)
}
