import test from 'node:test'
import assert from 'node:assert/strict'

import {
  buildTodoCreatePayload,
  formatTodoTimeRange,
} from './timeRange.js'

// ==================== TIME RANGE FEATURE TESTS START ====================
test('disabled time range sends two null values', () => {
  assert.deepEqual(
    buildTodoCreatePayload('write docs', false, '', ''),
    { title: 'write docs', startTime: null, endTime: null }
  )
})

test('enabled time range requires both values', () => {
  assert.throws(
    () => buildTodoCreatePayload('write docs', true, '2026-06-20T09:00', ''),
    /开始时间和结束时间必须同时填写/
  )
})

test('enabled time range rejects invalid ordering', () => {
  assert.throws(
    () => buildTodoCreatePayload(
      'write docs',
      true,
      '2026-06-20T11:30',
      '2026-06-20T09:00'
    ),
    /结束时间必须晚于开始时间/
  )
})

test('enabled time range builds the backend payload', () => {
  assert.deepEqual(
    buildTodoCreatePayload(
      'write docs',
      true,
      '2026-06-20T09:00',
      '2026-06-20T11:30'
    ),
    {
      title: 'write docs',
      startTime: '2026-06-20T09:00',
      endTime: '2026-06-20T11:30',
    }
  )
})

test('same-day time range uses the compact format', () => {
  assert.equal(
    formatTodoTimeRange('2026-06-20T09:00:00', '2026-06-20T11:30:00'),
    '06月20日 09:00 - 11:30'
  )
})

test('cross-day time range displays both dates', () => {
  assert.equal(
    formatTodoTimeRange('2026-06-20T22:00:00', '2026-06-21T01:00:00'),
    '06月20日 22:00 - 06月21日 01:00'
  )
})

test('missing time range has no display text', () => {
  assert.equal(formatTodoTimeRange(null, null), '')
})
// ===================== TIME RANGE FEATURE TESTS END =====================
