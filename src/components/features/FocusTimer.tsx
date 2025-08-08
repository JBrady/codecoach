'use client'

import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Play, Pause, Square, RotateCcw } from 'lucide-react'
import { useFocusStore } from '@/stores/focus-store'
import { formatTime } from '@/lib/utils'
import { toast } from 'sonner'

interface FocusTimerProps {
  className?: string
}

export function FocusTimer({ className }: FocusTimerProps) {
  const {
    currentSession,
    isActive,
    timeRemaining,
    isPaused,
    focusDuration,
    breakDuration,
    longBreakDuration,
    sessionCount,
    startSession,
    pauseSession,
    resumeSession,
    stopSession,
    completeSession,
    updateTimeRemaining,
  } = useFocusStore()

  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Timer logic
  useEffect(() => {
    if (isActive && !isPaused && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        updateTimeRemaining(timeRemaining - 1)
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isActive, isPaused, timeRemaining, updateTimeRemaining])

  // Handle session completion
  useEffect(() => {
    if (timeRemaining === 0 && isActive) {
      completeSession()
      toast.success('Session completed! Great job! 🎉')
      
      // Auto-start break if it's a focus session
      if (currentSession?.type === 'FOCUS') {
        const shouldTakeLongBreak = (sessionCount + 1) % 4 === 0
        const breakType = shouldTakeLongBreak ? 'LONG_BREAK' : 'BREAK'
        const breakDuration = shouldTakeLongBreak ? longBreakDuration : breakDuration
        
        setTimeout(() => {
          startSession({
            title: shouldTakeLongBreak ? 'Long Break' : 'Short Break',
            description: 'Time to rest and recharge',
            duration: breakDuration,
            type: breakType,
          })
          toast.info(`Starting ${shouldTakeLongBreak ? 'long' : 'short'} break`)
        }, 1000)
      }
    }
  }, [timeRemaining, isActive, currentSession, sessionCount, focusDuration, breakDuration, longBreakDuration, startSession, completeSession])

  const handleStartFocus = () => {
    startSession({
      title: 'Focus Session',
      description: 'Time to focus and get things done',
      duration: focusDuration,
      type: 'FOCUS',
    })
    toast.info('Focus session started! 🚀')
  }

  const handleStartBreak = () => {
    const shouldTakeLongBreak = sessionCount % 4 === 0
    const breakType = shouldTakeLongBreak ? 'LONG_BREAK' : 'BREAK'
    const duration = shouldTakeLongBreak ? longBreakDuration : breakDuration
    
    startSession({
      title: shouldTakeLongBreak ? 'Long Break' : 'Short Break',
      description: 'Time to rest and recharge',
      duration,
      type: breakType,
    })
    toast.info(`${shouldTakeLongBreak ? 'Long' : 'Short'} break started`)
  }

  const handlePauseResume = () => {
    if (isPaused) {
      resumeSession()
      toast.info('Session resumed')
    } else {
      pauseSession()
      toast.info('Session paused')
    }
  }

  const handleStop = () => {
    stopSession()
    toast.info('Session stopped')
  }

  const progress = currentSession 
    ? ((currentSession.duration * 60 - timeRemaining) / (currentSession.duration * 60)) * 100
    : 0

  const getSessionColor = () => {
    if (!currentSession) return 'bg-gray-100'
    switch (currentSession.type) {
      case 'FOCUS':
        return 'bg-blue-100 border-blue-200'
      case 'BREAK':
        return 'bg-green-100 border-green-200'
      case 'LONG_BREAK':
        return 'bg-purple-100 border-purple-200'
      default:
        return 'bg-gray-100 border-gray-200'
    }
  }

  return (
    <Card className={`w-full max-w-md mx-auto ${getSessionColor()} ${className}`}>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">
          {currentSession ? currentSession.title : 'Focus Timer'}
        </CardTitle>
        {currentSession?.description && (
          <p className="text-sm text-gray-600">{currentSession.description}</p>
        )}
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Timer Display */}
        <div className="text-center">
          <div className="text-6xl font-mono font-bold text-gray-800 mb-2">
            {formatTime(timeRemaining)}
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Session Info */}
        {currentSession && (
          <div className="text-center text-sm text-gray-600">
            <p>Session {sessionCount + 1} of 4</p>
            <p>Next: {sessionCount % 4 === 3 ? 'Long Break' : 'Short Break'}</p>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex justify-center space-x-2">
          {!isActive ? (
            <>
              <Button 
                onClick={handleStartFocus}
                className="bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                <Play className="w-4 h-4 mr-2" />
                Start Focus
              </Button>
              <Button 
                onClick={handleStartBreak}
                variant="outline"
                size="lg"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Take Break
              </Button>
            </>
          ) : (
            <>
              <Button 
                onClick={handlePauseResume}
                className="bg-orange-600 hover:bg-orange-700"
                size="lg"
              >
                {isPaused ? (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </>
                )}
              </Button>
              <Button 
                onClick={handleStop}
                variant="outline"
                size="lg"
              >
                <Square className="w-4 h-4 mr-2" />
                Stop
              </Button>
            </>
          )}
        </div>

        {/* Quick Stats */}
        <div className="text-center text-xs text-gray-500">
          <p>Today's sessions: {sessionCount}</p>
          <p>Focus: {focusDuration}m | Break: {breakDuration}m | Long: {longBreakDuration}m</p>
        </div>
      </CardContent>
    </Card>
  )
}
