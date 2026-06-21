// ==================== TIME RANGE FEATURE START ====================
export function buildTodoCreatePayload(title, hasTimeRange, startTime, endTime) {
  if (!hasTimeRange) {
    return { title, startTime: null, endTime: null }
  }

  if (!startTime || !endTime) {
    throw new Error('开始时间和结束时间必须同时填写')
  }

  const start = new Date(startTime)
  const end = new Date(endTime)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    throw new Error('结束时间必须晚于开始时间')
  }

  return { title, startTime, endTime }
}

export function formatTodoTimeRange(startTime, endTime) {
  if (!startTime || !endTime) {
    return ''
  }

  const start = toDateParts(startTime)
  const end = toDateParts(endTime)
  if (!start || !end) {
    return ''
  }

  const startText = `${start.month}月${start.day}日 ${start.hour}:${start.minute}`
  const sameDay = start.year === end.year
    && start.month === end.month
    && start.day === end.day

  if (sameDay) {
    return `${startText} - ${end.hour}:${end.minute}`
  }

  return `${startText} - ${end.month}月${end.day}日 ${end.hour}:${end.minute}`
}

function toDateParts(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  return {
    year: date.getFullYear(),
    month: pad(date.getMonth() + 1),
    day: pad(date.getDate()),
    hour: pad(date.getHours()),
    minute: pad(date.getMinutes()),
  }
}

function pad(value) {
  return String(value).padStart(2, '0')
}
// ===================== TIME RANGE FEATURE END =====================
