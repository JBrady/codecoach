import { z } from "zod"

// User validation schemas
export const userProfileSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  username: z.string().min(3, "Username must be at least 3 characters").max(30).optional(),
  bio: z.string().max(500).optional(),
  timezone: z.string().default("UTC"),
  language: z.string().default("en"),
})

export const userPreferencesSchema = z.object({
  focusSessionDuration: z.number().min(1).max(120).default(25),
  breakDuration: z.number().min(1).max(30).default(5),
  longBreakDuration: z.number().min(5).max(60).default(15),
  sessionsUntilLongBreak: z.number().min(1).max(10).default(4),
  emailNotifications: z.boolean().default(true),
  pushNotifications: z.boolean().default(true),
})

// Focus session validation schemas
export const focusSessionSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().max(500).optional(),
  duration: z.number().min(1).max(480), // 1 minute to 8 hours
  type: z.enum(["FOCUS", "BREAK", "LONG_BREAK", "CUSTOM"]),
  category: z.enum(["CODING", "LEARNING", "PLANNING", "MEETING", "OTHER"]),
  scheduledStartAt: z.date().optional(),
})

export const focusSessionUpdateSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(["PLANNED", "IN_PROGRESS", "COMPLETED", "INTERRUPTED", "CANCELED"]).optional(),
  actualDuration: z.number().min(1).optional(),
  productivityRating: z.number().min(1).max(5).optional(),
  energyLevel: z.number().min(1).max(5).optional(),
  distractionCount: z.number().min(0).optional(),
})

// Task validation schemas
export const taskSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().max(500).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED", "CANCELED"]).default("TODO"),
  estimatedMinutes: z.number().min(1).optional(),
  dueDate: z.date().optional(),
  focusSessionId: z.string().optional(),
  goalId: z.string().optional(),
})

export const taskUpdateSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED", "CANCELED"]).optional(),
  estimatedMinutes: z.number().min(1).optional(),
  actualMinutes: z.number().min(1).optional(),
  dueDate: z.date().optional(),
  completedAt: z.date().optional(),
})

// Goal validation schemas
export const goalSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().max(500).optional(),
  type: z.enum(["CAREER", "LEARNING", "HEALTH", "FINANCIAL", "PERSONAL", "OTHER"]),
  targetValue: z.number().positive().optional(),
  unit: z.string().max(20).optional(),
  targetDate: z.date().optional(),
})

export const goalUpdateSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  type: z.enum(["CAREER", "LEARNING", "HEALTH", "FINANCIAL", "PERSONAL", "OTHER"]).optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "PAUSED", "CANCELED"]).optional(),
  targetValue: z.number().positive().optional(),
  currentValue: z.number().min(0).optional(),
  unit: z.string().max(20).optional(),
  targetDate: z.date().optional(),
  completedAt: z.date().optional(),
})

// AI Coaching validation schemas
export const aiCoachingSchema = z.object({
  topic: z.string().min(1, "Topic is required").max(100),
  question: z.string().min(10, "Question must be at least 10 characters").max(1000),
})

// Search and filter schemas
export const searchSchema = z.object({
  query: z.string().max(100).optional(),
  category: z.enum(["ALL", "CODING", "LEARNING", "PLANNING", "MEETING", "OTHER"]).optional(),
  status: z.enum(["ALL", "PLANNED", "IN_PROGRESS", "COMPLETED", "INTERRUPTED", "CANCELED"]).optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
})
