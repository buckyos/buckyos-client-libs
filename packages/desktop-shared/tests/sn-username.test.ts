import { afterEach, expect, test, vi } from 'vitest'
import { checkRegistrationUsername, scheduleSnUsernameCheck, snUsernameField, snUsernameRejection, type SnUsernameAvailability } from '../src/snUsername.ts'

const available = async (name: string) => ({ valid: true, reason: 'ok', message: '', normalized_name: name })
const refused = async () => ({ valid: false, reason: 'invalid_username', message: '', normalized_name: '' })

afterEach(() => vi.useRealTimers())

test('registration checks the actual text before asking SN', () => {
  for (const [name, issue] of [
    ['', 'format_hint'], ['MiXed-7', 'lowercase'], ['1abcdef', 'start'], ['-abcdef', 'start'],
    ['abcdef-', 'end'], ['abc.def', 'characters'], ['abc_def', 'characters'], [' abcdefg ', 'characters'],
    ['你好abcde', 'characters'],
  ]) {
    expect(snUsernameField(name, null), name).toMatchObject({ status: issue, checking: false, invalid: name !== '' })
  }
  for (const name of ['x-man77', 'a--bc12']) expect(snUsernameField(name, null).status).toBe('checking')
})

test('SN alone decides availability regardless of name length', async () => {
  for (const name of ['a', 'x-man', 'a'.repeat(64)]) {
    expect(snUsernameField(name, null).status).toBe('checking')
    expect(await checkRegistrationUsername(name, available)).toBe('ok')
    expect(await checkRegistrationUsername(name, refused)).toBe('unavailable')
  }
  expect(snUsernameRejection('invalid_username', 'username is reserved by server')).toBe('reserved')
  expect(snUsernameRejection('already_exists', '')).toBe('taken')
  expect(snUsernameRejection('username_already_exists', '')).toBe('taken')
  expect(snUsernameRejection('bns_name_already_exists', '')).toBe('bns_taken')
  expect(snUsernameRejection('invalid_email', '')).toBeNull()
})

test('a changed name cancels pending checks and ignores late responses', async () => {
  vi.useFakeTimers()
  const replies: SnUsernameAvailability[] = []
  const apply = (availability: SnUsernameAvailability) => replies.push(availability)
  scheduleSnUsernameCheck('abcdefg', 350, available, apply)()
  let finish!: (value: Awaited<ReturnType<typeof available>>) => void
  const slow = new Promise<Awaited<ReturnType<typeof available>>>((resolve) => { finish = resolve })
  const ignore = scheduleSnUsernameCheck('oldname', 350, () => slow, apply)
  await vi.advanceTimersByTimeAsync(350)
  ignore()
  scheduleSnUsernameCheck('x-man', 350, refused, apply)
  await vi.advanceTimersByTimeAsync(350)
  finish(await available('oldname'))
  await vi.advanceTimersByTimeAsync(0)
  expect(replies).toEqual([{ name: 'x-man', result: 'unavailable' }])
})
