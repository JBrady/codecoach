import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type FocusSessionType = 'FOCUS' | 'BREAK' | 'LONG_BREAK' | 'CUSTOM'
export type FocusSessionStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'INTERRUPTED' | 'CANCELED'

interface FocusSession {
  id: string
  title: string
  description?: string
  duration: number // minutes
  type: FocusSessionType
  status: FocusSessionStatus
  scheduledStartAt?: Date
  actualStartAt?: Date
  actualEndAt?: Date
}

interface FocusState {
  // Current session
  currentSession: FocusSession | null
  isActive: boolean
  timeRemaining: number // seconds
  isPaused: boolean
  
  // Session history
  completedSessions: FocusSession[]
  sessionCount: number
  
  // Settings
  focusDuration: number // minutes
  breakDuration: number // minutes
  longBreakDuration: number // minutes
  sessionsUntilLongBreak: number
  
  // Actions
  startSession: (session: Omit<FocusSession, 'id' | 'status' | 'actualStartAt'>) => void
  pauseSession: () => void
  resumeSession: () => void
  stopSession: () => void
  completeSession: () => void
  updateTimeRemaining: (seconds: number) => void
  updateSettings: (settings: Partial<{
    focusDuration: number
    breakDuration: number
    longBreakDuration: number
    sessionsUntilLongBreak: number
  }>) => void
  reset: () => void
}

const initialState = {
  currentSession: null,
  isActive: false,
  timeRemaining: 0,
  isPaused: false,
  completedSessions: [],
  sessionCount: 0,
  focusDuration: 25,
  breakDuration: 5,
  longBreakDuration: 15,
  sessionsUntilLongBreak: 4,
}

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      startSession: (session) => {
        const newSession: FocusSession = {
          ...session,
          id: crypto.randomUUID(),
          status: 'IN_PROGRESS',
          actualStartAt: new Date(),
        }
        
        set({
          currentSession: newSession,
          isActive: true,
          timeRemaining: session.duration * 60,
          isPaused: false,
        })
      },
      
      pauseSession: () => {
        set({ isPaused: true })
      },
      
      resumeSession: () => {
        set({ isPaused: false })
      },
      
      stopSession: () => {
        const { currentSession } = get()
        if (currentSession) {
          const updatedSession = {
            ...currentSession,
            status: 'INTERRUPTED' as FocusSessionStatus,
            actualEndAt: new Date(),
          }
          
          set({
            currentSession: null,
            isActive: false,
            timeRemaining: 0,
            isPaused: false,
            completedSessions: [...get().completedSessions, updatedSession],
          })
        }
      },
      
      completeSession: () => {
        const { currentSession } = get()
        if (currentSession) {
          const updatedSession = {
            ...currentSession,
            status: 'COMPLETED' as FocusSessionStatus,
            actualEndAt: new Date(),
          }
          
          set({
            currentSession: null,
            isActive: false,
            timeRemaining: 0,
            isPaused: false,
            completedSessions: [...get().completedSessions, updatedSession],
            sessionCount: get().sessionCount + 1,
          })
        }
      },
      
      updateTimeRemaining: (seconds) => {
        set({ timeRemaining: seconds })
      },
      
      updateSettings: (settings) => {
        set(settings)
      },
      
      reset: () => {
        set(initialState)
      },
    }),
    {
      name: 'focus-store',
      partialize: (state) => ({
        completedSessions: state.completedSessions,
        sessionCount: state.sessionCount,
        focusDuration: state.focusDuration,
        breakDuration: state.breakDuration,
        longBreakDuration: state.longBreakDuration,
        sessionsUntilLongBreak: state.sessionsUntilLongBreak,
      }),
    }
  )
)
