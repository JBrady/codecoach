import { z } from 'zod'
import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/trpc'
import { focusSessionSchema, focusSessionUpdateSchema } from '@/lib/validations'

export const focusRouter = createTRPCRouter({
  // Get all focus sessions for the current user
  getAll: protectedProcedure
    .query(async ({ ctx }) => {
      const sessions = await ctx.db.focusSession.findMany({
        where: {
          userId: ctx.session.user.id,
        },
        orderBy: {
          createdAt: 'desc',
        },
      })
      return sessions
    }),

  // Get a single focus session
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const session = await ctx.db.focusSession.findFirst({
        where: {
          id: input.id,
          userId: ctx.session.user.id,
        },
      })
      return session
    }),

  // Create a new focus session
  create: protectedProcedure
    .input(focusSessionSchema)
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.db.focusSession.create({
        data: {
          ...input,
          userId: ctx.session.user.id,
          status: 'PLANNED',
        },
      })
      return session
    }),

  // Update a focus session
  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      data: focusSessionUpdateSchema,
    }))
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.db.focusSession.update({
        where: {
          id: input.id,
          userId: ctx.session.user.id,
        },
        data: input.data,
      })
      return session
    }),

  // Delete a focus session
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.focusSession.delete({
        where: {
          id: input.id,
          userId: ctx.session.user.id,
        },
      })
      return { success: true }
    }),

  // Get today's sessions
  getToday: protectedProcedure
    .query(async ({ ctx }) => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const sessions = await ctx.db.focusSession.findMany({
        where: {
          userId: ctx.session.user.id,
          createdAt: {
            gte: today,
            lt: tomorrow,
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      })
      return sessions
    }),

  // Get session statistics
  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const [todaySessions, totalSessions, completedSessions] = await Promise.all([
        ctx.db.focusSession.count({
          where: {
            userId: ctx.session.user.id,
            createdAt: {
              gte: today,
              lt: tomorrow,
            },
          },
        }),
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
      ])

      return {
        todaySessions,
        totalSessions,
        completedSessions,
        completionRate: totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0,
      }
    }),
})
