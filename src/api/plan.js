
import request from '@/utils/request'

export function planList(config = {}) {
   return request({
      ...config,
      url: '/trojan/user/planlist',
      method: 'get',
   })
}

export function planInfo(name) {
   return request.get(`/trojan/user/plan?name=${name}`)
}
