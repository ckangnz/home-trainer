import type { CompletionSource } from '@/data/models'
import type { TrainerId } from '@/figure/look'
import type { PlaybackStep, RoutineBody } from '@/workouts/types'
import { activeDurationMs, stepElapsed, stepLimitMs, type PlayerState, type WorkLogEntry } from './machine'

export interface WorkoutSession {
  title: string
  body: RoutineBody
  source: CompletionSource
  exitTo: string
}

export interface WorkoutCheckpoint {
  index: number
  stepElapsedMs: number
  activeMs: number
  extraMs: number
  completedWork: number
  workLog: WorkLogEntry[]
}

export interface OngoingWorkout {
  version: 1
  path: string
  startedAt: number
  trainer: TrainerId
  session: WorkoutSession
  steps: PlaybackStep[]
  checkpoint: WorkoutCheckpoint
}

const key = (uid: string) => `hometrainer.workout.v1:${uid}`

export function readOngoingWorkout(uid: string): OngoingWorkout | null {
  try {
    const raw = localStorage.getItem(key(uid))
    if (!raw) return null
    const saved: OngoingWorkout = JSON.parse(raw)
    const checkpoint = saved?.checkpoint
    if (saved?.version !== 1 || !/^\/(app|dev)\/play\/(workout|exercise|routine|cooldown)\/[^/]+$/.test(saved.path)
      || typeof saved.session?.title !== 'string' || !Array.isArray(saved.session.body?.items)
      || !Array.isArray(saved.steps) || !checkpoint || !Number.isInteger(checkpoint.index)
      || !saved.steps[checkpoint.index] || !Array.isArray(checkpoint.workLog)
      || ![saved.startedAt, checkpoint.stepElapsedMs, checkpoint.activeMs, checkpoint.extraMs, checkpoint.completedWork]
        .every((value) => Number.isFinite(value) && value >= 0)) return null
    return saved
  } catch {
    return null
  }
}

export function writeOngoingWorkout(uid: string, saved: OngoingWorkout): boolean {
  try {
    localStorage.setItem(key(uid), JSON.stringify(saved))
    return true
  } catch {
    return false
  }
}

export function clearOngoingWorkout(uid: string, startedAt: number) {
  try {
    if (readOngoingWorkout(uid)?.startedAt === startedAt) localStorage.removeItem(key(uid))
  } catch {
    // Storage can be disabled; the in-memory player still works.
  }
}

export function checkpointWorkout(state: PlayerState, now: number): WorkoutCheckpoint {
  const elapsed = stepElapsed(state, now)
  return {
    index: state.index,
    stepElapsedMs: Math.min(elapsed, stepLimitMs(state) ?? elapsed),
    activeMs: activeDurationMs(state, now),
    extraMs: state.extraMs,
    completedWork: state.completedWork,
    workLog: state.workLog,
  }
}

// A restored document has a new performance clock. Rebase it from durations,
// never from a persisted performance.now() value or time spent away.
export function restoreWorkout(saved: OngoingWorkout, now: number): PlayerState {
  const { activeMs, ...checkpoint } = saved.checkpoint
  return {
    ...checkpoint,
    steps: saved.steps,
    status: 'paused',
    startedAt: now - activeMs,
    finishedAt: null,
    runningSince: null,
    pausedSince: now,
    pausedMs: 0,
    enteredBy: 'user',
    runId: 1,
  }
}
