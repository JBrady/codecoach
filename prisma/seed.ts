import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create a sample user
  const user = await prisma.user.upsert({
    where: { email: 'demo@codecoach.com' },
    update: {},
    create: {
      email: 'demo@codecoach.com',
      name: 'Demo User',
      username: 'demouser',
      bio: 'A demo user for testing CodeCoach features',
      focusSessionDuration: 25,
      breakDuration: 5,
      longBreakDuration: 15,
      sessionsUntilLongBreak: 4,
    },
  })

  console.log('✅ Created demo user:', user.email)

  // Create some sample focus sessions
  const focusSessions = await Promise.all([
    prisma.focusSession.create({
      data: {
        userId: user.id,
        title: 'Morning Coding Session',
        description: 'Working on the main feature',
        duration: 25,
        type: 'FOCUS',
        category: 'CODING',
        status: 'COMPLETED',
        actualStartAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        actualEndAt: new Date(Date.now() - 2 * 60 * 60 * 1000 + 25 * 60 * 1000),
        productivityRating: 4,
        energyLevel: 4,
      },
    }),
    prisma.focusSession.create({
      data: {
        userId: user.id,
        title: 'Short Break',
        description: 'Quick rest and stretch',
        duration: 5,
        type: 'BREAK',
        category: 'OTHER',
        status: 'COMPLETED',
        actualStartAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
        actualEndAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000 + 5 * 60 * 1000),
      },
    }),
    prisma.focusSession.create({
      data: {
        userId: user.id,
        title: 'Learning Session',
        description: 'Studying new React patterns',
        duration: 25,
        type: 'FOCUS',
        category: 'LEARNING',
        status: 'COMPLETED',
        actualStartAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        actualEndAt: new Date(Date.now() - 1 * 60 * 60 * 1000 + 25 * 60 * 1000),
        productivityRating: 5,
        energyLevel: 3,
      },
    }),
  ])

  console.log('✅ Created', focusSessions.length, 'focus sessions')

  // Create some sample tasks
  const tasks = await Promise.all([
    prisma.task.create({
      data: {
        userId: user.id,
        title: 'Implement user authentication',
        description: 'Set up NextAuth.js with GitHub and Google providers',
        priority: 'HIGH',
        status: 'COMPLETED',
        estimatedMinutes: 120,
        actualMinutes: 90,
        completedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
    }),
    prisma.task.create({
      data: {
        userId: user.id,
        title: 'Design focus timer component',
        description: 'Create ADHD-friendly timer interface',
        priority: 'HIGH',
        status: 'COMPLETED',
        estimatedMinutes: 60,
        actualMinutes: 45,
        completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
    }),
    prisma.task.create({
      data: {
        userId: user.id,
        title: 'Set up database schema',
        description: 'Create Prisma models for all entities',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        estimatedMinutes: 90,
        actualMinutes: 30,
      },
    }),
    prisma.task.create({
      data: {
        userId: user.id,
        title: 'Write documentation',
        description: 'Create comprehensive README and API docs',
        priority: 'LOW',
        status: 'TODO',
        estimatedMinutes: 120,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      },
    }),
  ])

  console.log('✅ Created', tasks.length, 'tasks')

  // Create some sample goals
  const goals = await Promise.all([
    prisma.goal.create({
      data: {
        userId: user.id,
        title: 'Complete CodeCoach MVP',
        description: 'Build the core features for the ADHD-friendly productivity app',
        type: 'CAREER',
        status: 'ACTIVE',
        targetValue: 100,
        currentValue: 60,
        unit: '%',
        targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      },
    }),
    prisma.goal.create({
      data: {
        userId: user.id,
        title: 'Learn TypeScript Advanced Patterns',
        description: 'Master advanced TypeScript concepts and patterns',
        type: 'LEARNING',
        status: 'ACTIVE',
        targetValue: 20,
        currentValue: 8,
        unit: 'hours',
        targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
      },
    }),
  ])

  console.log('✅ Created', goals.length, 'goals')

  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
