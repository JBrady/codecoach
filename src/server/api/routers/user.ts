import { z } from 'zod'
import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/trpc'
import { userProfileSchema, userPreferencesSchema } from '@/lib/validations'

export const userRouter = createTRPCRouter({
  // Get current user profile
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      const user = await ctx.db.user.findUnique({
        where: {
          id: ctx.session.user.id,
        },
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          bio: true,
          avatar: true,
          timezone: true,
          language: true,
          focusSessionDuration: true,
          breakDuration: true,
          longBreakDuration: true,
          sessionsUntilLongBreak: true,
          emailNotifications: true,
          pushNotifications: true,
          subscriptionTier: true,
          subscriptionStatus: true,
          createdAt: true,
          lastActiveAt: true,
        },
      })
      return user
    }),

  // Update user profile
  updateProfile: protectedProcedure
    .input(userProfileSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.update({
        where: {
          id: ctx.session.user.id,
        },
        data: input,
      })
      return user
    }),

  // Update user preferences
  updatePreferences: protectedProcedure
    .input(userPreferencesSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.update({
        where: {
          id: ctx.session.user.id,
        },
        data: input,
      })
      return user
    }),

  // Get user statistics
  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      const [totalSessions, completedSessions, totalTasks, completedTasks] = await Promise.all([
        ctx.db.focusSession.count({
          where: {
            userId: ctx.session.user.id,
          },
        }),
        ctx.db.focusSession.count({
          where: {
            userId: ctx.session.user.id,
            status: 'COMPLETED',
          },
        }),
        ctx.db.task.count({
          where: {
            userId: ctx.session.user.id,
          },
        }),
        ctx.db.task.count({
          where: {
            userId: ctx.session.user.id,
            status: 'COMPLETED',
          },
        }),
      ])

      return {
        totalSessions,
        completedSessions,
        sessionCompletionRate: totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0,
        totalTasks,
        completedTasks,
        taskCompletionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
      }
    }),

  // Update last active timestamp
  updateLastActive: protectedProcedure
    .mutation(async ({ ctx }) => {
      await ctx.db.user.update({
        where: {
          id: ctx.session.user.id,
        },
        data: {
          lastActiveAt: new Date(),
        },
      })
      return { success: true }
    }),
})
