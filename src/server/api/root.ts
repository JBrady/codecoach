import { createTRPCRouter } from '@/server/trpc'
import { focusRouter } from './routers/focus'
import { userRouter } from './routers/user'

export const appRouter = createTRPCRouter({
  focus: focusRouter,
  user: userRouter,
})

export type AppRouter = typeof appRouter
