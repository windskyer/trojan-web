import test from 'node:test'
import assert from 'node:assert/strict'
import { publicShareUrl, telegramLink } from '../src/utils/publicShare.mjs'

const page = 'https://example.org/?token=private#/pay/user?order=secret'

test('site sharing drops the current URL and only adds campaign metadata', () => {
    for (const channel of ['copy', 'poster', 'native']) {
        assert.equal(publicShareUrl(page, channel),
            `https://example.org/?utm_source=${channel}&utm_medium=referral&utm_campaign=site_share#/`)
    }
})

test('Telegram preserves the hash route and encodes the plan and message separately', () => {
    const plan = '月付 + & #?'
    const url = publicShareUrl(page, 'telegram', plan)
    const telegram = new URL(telegramLink(url, 'Try it'))
    assert.equal(telegram.searchParams.get('url'), url)
    assert.equal(telegram.searchParams.get('text'), 'Try it')
    assert.ok(telegram.href.endsWith('Try%20it'))
    assert.equal(new URL(url).search, '')
    assert.equal(new URLSearchParams(new URL(url).hash.slice(3)).get('plan'), plan)
})
