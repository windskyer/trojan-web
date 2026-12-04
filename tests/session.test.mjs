import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const storage = new Map()
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: key => storage.delete(key)
}
Object.defineProperty(globalThis, 'navigator', { value: { language: 'en' }, configurable: true })
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
after(() => server.close())
const { default: request } = await server.ssrLoadModule('/src/utils/request.js')
const { default: pinia } = await server.ssrLoadModule('/src/store/index.js')
const { useUserStore } = await server.ssrLoadModule('/src/store/user.js')
const { useSettingsStore } = await server.ssrLoadModule('/src/store/settings.js')
const user = useUserStore(pinia)
useSettingsStore(pinia).nprogress = false

function response(config, data) {
  return { config, data, status: 200, statusText: 'OK', headers: {} }
}

test('ordinary users authenticate once and concurrent checks share a request', async () => {
  user.setToken('member')
  let calls = 0
  request.defaults.adapter = async config => {
    calls++
    return response(config, { code: 200, data: { username: 'member' } })
  }
  await Promise.all([user.login(), user.login()])
  assert.equal(calls, 1)
  assert.equal(user.authenticated, true)
  assert.equal(user.isAdmin, false)
  user.logout()
  assert.equal(user.authenticated, false)
})

test('changing token discards a pending authentication result', async () => {
  user.setToken('old')
  let resolve
  request.defaults.adapter = config => new Promise(done => { resolve = data => done(response(config, data)) })
  const pending = user.login()
  await new Promise(done => setImmediate(done))
  user.setToken('new')
  resolve({ code: 200, data: { username: 'admin' } })
  await assert.rejects(pending, /Session changed/)
  assert.equal(user.isAdmin, false)
  assert.equal(user.authenticated, false)
})

test('invalid session response clears authentication', async () => {
  request.defaults.adapter = async config => response(config, { code: 201 })
  await assert.rejects(user.login(), /Invalid session/)
  assert.equal(user.token, '')
  assert.equal(user.authenticated, false)
})

test('silent analytics failures never log out a signed in user', async () => {
  user.setToken('valid')
  request.defaults.adapter = async config => {
    const error = new Error('Unauthorized')
    error.config = config
    error.response = { status: 401, config }
    throw error
  }
  await assert.rejects(request.post('/analytics/visit', {}, { silent: true }))
  assert.equal(user.token, 'valid')
})

test('concurrent requests keep progress active until the final response', async () => {
  const { default: progress } = await import('nprogress')
  const originalStart = progress.start
  const originalDone = progress.done
  let starts = 0
  let finishes = 0
  progress.start = () => { starts++ }
  progress.done = () => { finishes++ }
  useSettingsStore(pinia).nprogress = true
  try {
    const resolvers = []
    request.defaults.adapter = config => new Promise(done => {
      resolvers.push(() => done(response(config, {})))
    })
    const first = request.get('/first')
    const second = request.get('/second')
    await new Promise(done => setImmediate(done))
    assert.equal(starts, 1)
    resolvers[0]()
    await first
    assert.equal(finishes, 0)
    resolvers[1]()
    await second
    assert.equal(finishes, 1)
  } finally {
    useSettingsStore(pinia).nprogress = false
    progress.start = originalStart
    progress.done = originalDone
  }
})
