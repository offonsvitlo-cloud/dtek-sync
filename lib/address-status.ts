import { analyzeNow, findDayKeys, halfSlots, kyivClock, type Snapshot } from './schedule'

export type QueueStatus = ReturnType<typeof analyzeNow>

export function queueStatus(snapshot: Snapshot, queue: string, now: Date) {
  const { todayKey, tomorrowKey } = findDayKeys(snapshot, now)
  const today = halfSlots(snapshot.days?.[todayKey]?.[queue])
  const tomorrow = halfSlots(tomorrowKey ? snapshot.days?.[tomorrowKey]?.[queue] : undefined)
  return { now: analyzeNow(today, tomorrow, kyivClock(now).minutesOfDay) }
}
