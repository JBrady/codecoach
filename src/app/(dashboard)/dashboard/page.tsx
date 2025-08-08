'use client'

import { FocusTimer } from '@/components/features/FocusTimer'
import { ProgressCard } from '@/components/features/ProgressCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Target, CheckCircle, TrendingUp } from 'lucide-react'
import { useFocusStore } from '@/stores/focus-store'

export default function DashboardPage() {
  const { sessionCount, completedSessions, focusDuration, breakDuration } = useFocusStore()

  // Calculate some basic stats
  const todaySessions = completedSessions.filter(session => {
    const today = new Date()
    const sessionDate = new Date(session.actualStartAt!)
    return sessionDate.toDateString() === today.toDateString()
  })

  const totalFocusTime = todaySessions
    .filter(session => session.type === 'FOCUS')
    .reduce((total, session) => total + session.duration, 0)

  const completedTasks = todaySessions.filter(session => session.status === 'COMPLETED').length

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">Welcome to CodeCoach</h1>
          <p className="text-gray-600">Your ADHD-friendly productivity companion</p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Focus Timer - Main Feature */}
          <div className="lg:col-span-2">
            <FocusTimer />
          </div>

          {/* Quick Stats */}
          <div className="space-y-4">
            <ProgressCard
              title="Today's Focus Time"
              value={totalFocusTime}
              unit="minutes"
              icon={<Clock className="w-5 h-5" />}
              color="primary"
            />
            
            <ProgressCard
              title="Sessions Completed"
              value={completedTasks}
              target={8}
              unit="sessions"
              icon={<CheckCircle className="w-5 h-5" />}
              color="success"
              trend="up"
              trendValue={12.5}
            />
            
            <ProgressCard
              title="Weekly Goal Progress"
              value={sessionCount}
              target={20}
              unit="sessions"
              icon={<Target className="w-5 h-5" />}
              color="warning"
            />
          </div>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Recent Activity</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todaySessions.length > 0 ? (
              <div className="space-y-3">
                {todaySessions.slice(0, 5).map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        session.type === 'FOCUS' ? 'bg-blue-500' :
                        session.type === 'BREAK' ? 'bg-green-500' :
                        'bg-purple-500'
                      }`} />
                      <div>
                        <p className="font-medium text-gray-900">{session.title}</p>
                        <p className="text-sm text-gray-600">
                          {session.duration} minutes • {session.status.toLowerCase()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {session.type}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No sessions yet today</p>
                <p className="text-sm">Start your first focus session to see activity here</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <Target className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <h3 className="font-semibold">Set Goals</h3>
              <p className="text-sm text-gray-600">Define your objectives</p>
            </CardContent>
          </Card>
          
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <h3 className="font-semibold">View Tasks</h3>
              <p className="text-sm text-gray-600">Manage your to-dos</p>
            </CardContent>
          </Card>
          
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <h3 className="font-semibold">Analytics</h3>
              <p className="text-sm text-gray-600">Track your progress</p>
            </CardContent>
          </Card>
          
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-orange-600" />
              <h3 className="font-semibold">AI Coach</h3>
              <p className="text-sm text-gray-600">Get personalized advice</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
