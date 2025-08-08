# CodeCoach - Technical Design Document

## 1. Overview

### 1.1 Purpose
This document provides detailed technical specifications for implementing CodeCoach, including component designs, API specifications, code organization, and development standards.

### 1.2 Technology Stack Summary
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: tRPC, Prisma ORM, PostgreSQL
- **Infrastructure**: Vercel, Upstash Redis, Vercel Postgres
- **External Services**: OpenAI API, NextAuth.js, Resend

## 2. Project Structure

### 2.1 Directory Organization
```
codecoach/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Authentication routes
│   │   ├── (dashboard)/       # Protected dashboard routes
│   │   ├── api/               # API routes
│   │   └── globals.css        # Global styles
│   ├── components/            # Reusable components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── forms/            # Form components
│   │   ├── charts/           # Data visualization
│   │   └── features/         # Feature-specific components
│   ├── lib/                  # Utility libraries
│   │   ├── auth.ts           # Authentication utilities
│   │   ├── db.ts             # Database utilities
│   │   ├── utils.ts          # General utilities
│   │   └── validations.ts    # Zod schemas
│   ├── server/               # tRPC server
│   │   ├── api/              # API procedures
│   │   ├── auth/             # Authentication procedures
│   │   ├── db/               # Database procedures
│   │   └── trpc.ts           # tRPC configuration
│   ├── hooks/                # Custom React hooks
│   ├── stores/               # State management (Zustand)
│   └── types/                # TypeScript type definitions
├── prisma/                   # Database schema and migrations
├── public/                   # Static assets
├── docs/                     # Documentation
└── tests/                    # Test files
```

### 2.2 Code Organization Principles
- **Feature-based**: Components organized by feature/domain
- **Separation of Concerns**: Clear boundaries between UI, logic, and data
- **Type Safety**: Full TypeScript coverage with strict mode
- **Reusability**: Shared components and utilities
- **Testability**: Components designed for easy testing

## 3. Component Specifications

### 3.1 Core UI Components

#### FocusTimer Component
```typescript
interface FocusTimerProps {
  duration: number; // minutes
  onStart: () => void;
  onPause: () => void;
  onStop: () => void;
  onComplete: () => void;
  isActive: boolean;
  timeRemaining: number; // seconds
  sessionType: 'focus' | 'break' | 'long-break';
}

const FocusTimer: React.FC<FocusTimerProps> = ({
  duration,
  onStart,
  onPause,
  onStop,
  onComplete,
  isActive,
  timeRemaining,
  sessionType
}) => {
  // Implementation
};
```

#### ProgressCard Component
```typescript
interface ProgressCardProps {
  title: string;
  value: number;
  target?: number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  icon?: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'danger';
}

const ProgressCard: React.FC<ProgressCardProps> = ({
  title,
  value,
  target,
  unit,
  trend,
  trendValue,
  icon,
  color = 'primary'
}) => {
  // Implementation
};
```

#### AICoachChat Component
```typescript
interface AICoachChatProps {
  conversationId?: string;
  topic?: ConversationTopic;
  onMessageSend: (message: string) => Promise<void>;
  onRecommendationAccept: (recommendationId: string) => void;
  isLoading?: boolean;
}

const AICoachChat: React.FC<AICoachChatProps> = ({
  conversationId,
  topic,
  onMessageSend,
  onRecommendationAccept,
  isLoading = false
}) => {
  // Implementation
};
```

### 3.2 Feature Components

#### Dashboard Component
```typescript
interface DashboardProps {
  user: User;
  metrics: DailyMetrics;
  recentSessions: FocusSession[];
  upcomingTasks: Task[];
  aiRecommendations: Recommendation[];
}

const Dashboard: React.FC<DashboardProps> = ({
  user,
  metrics,
  recentSessions,
  upcomingTasks,
  aiRecommendations
}) => {
  // Implementation with layout from wireframes
};
```

#### FocusSessionManager Component
```typescript
interface FocusSessionManagerProps {
  onSessionStart: (session: CreateFocusSessionInput) => void;
  onSessionUpdate: (sessionId: string, updates: Partial<FocusSession>) => void;
  onSessionComplete: (sessionId: string) => void;
  currentSession?: FocusSession;
  userPreferences: UserPreferences;
}

const FocusSessionManager: React.FC<FocusSessionManagerProps> = ({
  onSessionStart,
  onSessionUpdate,
  onSessionComplete,
  currentSession,
  userPreferences
}) => {
  // Implementation
};
```

#### GoalTracker Component
```typescript
interface GoalTrackerProps {
  goals: Goal[];
  onGoalCreate: (goal: CreateGoalInput) => void;
  onGoalUpdate: (goalId: string, updates: Partial<Goal>) => void;
  onGoalDelete: (goalId: string) => void;
  onProgressUpdate: (goalId: string, progress: number) => void;
}

const GoalTracker: React.FC<GoalTrackerProps> = ({
  goals,
  onGoalCreate,
  onGoalUpdate,
  onGoalDelete,
  onProgressUpdate
}) => {
  // Implementation
};
```

### 3.3 Form Components

#### TaskForm Component
```typescript
interface TaskFormProps {
  initialData?: Partial<Task>;
  onSubmit: (data: CreateTaskInput) => void;
  onCancel: () => void;
  isLoading?: boolean;
  availableGoals?: Goal[];
}

const TaskForm: React.FC<TaskFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  availableGoals = []
}) => {
  // Implementation with React Hook Form + Zod validation
};
```

#### GoalForm Component
```typescript
interface GoalFormProps {
  initialData?: Partial<Goal>;
  onSubmit: (data: CreateGoalInput) => void;
  onCancel: () => void;
  isLoading?: boolean;
  parentGoals?: Goal[];
}

const GoalForm: React.FC<GoalFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  parentGoals = []
}) => {
  // Implementation
};
```

## 4. API Design

### 4.1 tRPC Router Structure

#### Main Router
```typescript
// src/server/trpc.ts
import { initTRPC, TRPCError } from '@trpc/server';
import { Context } from './context';

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(authMiddleware);
```

#### Auth Router
```typescript
// src/server/api/auth.ts
export const authRouter = router({
  // Authentication procedures
  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(8)
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),
    
  register: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(8),
      name: z.string().optional()
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),
    
  logout: protectedProcedure
    .mutation(async ({ ctx }) => {
      // Implementation
    })
});
```

#### Focus Sessions Router
```typescript
// src/server/api/focus-sessions.ts
export const focusSessionsRouter = router({
  // CRUD operations
  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      duration: z.number().min(1).max(480), // 1-8 hours
      type: z.enum(['FOCUS', 'BREAK', 'LONG_BREAK', 'CUSTOM']),
      category: z.enum(['CODING', 'LEARNING', 'PLANNING', 'MEETING', 'OTHER']),
      scheduledStartAt: z.date().optional()
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),
    
  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      updates: z.object({
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        status: z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'INTERRUPTED', 'CANCELED']).optional(),
        actualStartAt: z.date().optional(),
        actualEndAt: z.date().optional(),
        productivityRating: z.number().min(1).max(5).optional(),
        energyLevel: z.number().min(1).max(5).optional()
      })
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),
    
  list: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
      status: z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'INTERRUPTED', 'CANCELED']).optional(),
      dateRange: z.object({
        start: z.date(),
        end: z.date()
      }).optional()
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    }),
    
  getById: protectedProcedure
    .input(z.object({
      id: z.string()
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    }),
    
  delete: protectedProcedure
    .input(z.object({
      id: z.string()
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation
    })
});
```

#### AI Coach Router
```typescript
// src/server/api/ai-coach.ts
export const aiCoachRouter = router({
  // Conversation management
  createConversation: protectedProcedure
    .input(z.object({
      title: z.string().optional(),
      topic: z.enum(['CAREER', 'FOCUS', 'GOALS', 'SKILLS', 'PRODUCTIVITY', 'GENERAL'])
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),
    
  sendMessage: protectedProcedure
    .input(z.object({
      conversationId: z.string(),
      content: z.string().min(1).max(2000)
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation with OpenAI integration
    }),
    
  getConversation: protectedProcedure
    .input(z.object({
      id: z.string()
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    }),
    
  listConversations: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0)
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    }),
    
  // Recommendations
  getRecommendations: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(20).default(5),
      type: z.enum(['GOAL', 'TASK', 'SKILL', 'RESOURCE', 'HABIT']).optional()
    }))
    .query(async ({ input, ctx }) => {
      // Implementation with AI analysis
    }),
    
  acceptRecommendation: protectedProcedure
    .input(z.object({
      id: z.string(),
      actionTaken: z.boolean(),
      resultId: z.string().optional()
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation
    })
});
```

#### Analytics Router
```typescript
// src/server/api/analytics.ts
export const analyticsRouter = router({
  // Daily metrics
  getDailyMetrics: protectedProcedure
    .input(z.object({
      date: z.date().optional(),
      dateRange: z.object({
        start: z.date(),
        end: z.date()
      }).optional()
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    }),
    
  // Progress tracking
  getProgressSummary: protectedProcedure
    .input(z.object({
      period: z.enum(['week', 'month', 'quarter', 'year']).default('week')
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    }),
    
  // Skill analytics
  getSkillAnalytics: protectedProcedure
    .input(z.object({
      skillId: z.string().optional(),
      category: z.enum(['TECHNICAL', 'SOFT', 'DOMAIN', 'TOOL', 'LANGUAGE']).optional()
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    }),
    
  // Focus patterns
  getFocusPatterns: protectedProcedure
    .input(z.object({
      days: z.number().min(7).max(90).default(30)
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    })
});
```

### 4.2 API Response Formats

#### Standard Response Format
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    timestamp: string;
  };
}
```

#### Error Handling
```typescript
// src/lib/errors.ts
export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 400,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const ErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  AI_SERVICE_ERROR: 'AI_SERVICE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR'
} as const;
```

## 5. State Management

### 5.1 Zustand Stores

#### User Store
```typescript
// src/stores/userStore.ts
interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  clearUser: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isLoading: false,
  error: null,
  
  setUser: (user) => set({ user, error: null }),
  updateUser: (updates) => set((state) => ({
    user: state.user ? { ...state.user, ...updates } : null
  })),
  clearUser: () => set({ user: null, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error })
}));
```

#### Focus Session Store
```typescript
// src/stores/focusSessionStore.ts
interface FocusSessionState {
  currentSession: FocusSession | null;
  sessions: FocusSession[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setCurrentSession: (session: FocusSession | null) => void;
  updateCurrentSession: (updates: Partial<FocusSession>) => void;
  setSessions: (sessions: FocusSession[]) => void;
  addSession: (session: FocusSession) => void;
  updateSession: (id: string, updates: Partial<FocusSession>) => void;
  removeSession: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useFocusSessionStore = create<FocusSessionState>((set, get) => ({
  currentSession: null,
  sessions: [],
  isLoading: false,
  error: null,
  
  setCurrentSession: (session) => set({ currentSession: session }),
  updateCurrentSession: (updates) => set((state) => ({
    currentSession: state.currentSession 
      ? { ...state.currentSession, ...updates }
      : null
  })),
  setSessions: (sessions) => set({ sessions }),
  addSession: (session) => set((state) => ({
    sessions: [session, ...state.sessions]
  })),
  updateSession: (id, updates) => set((state) => ({
    sessions: state.sessions.map(session =>
      session.id === id ? { ...session, ...updates } : session
    )
  })),
  removeSession: (id) => set((state) => ({
    sessions: state.sessions.filter(session => session.id !== id)
  })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error })
}));
```

#### AI Coach Store
```typescript
// src/stores/aiCoachStore.ts
interface AICoachState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  recommendations: Recommendation[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (conversation: Conversation | null) => void;
  addMessage: (conversationId: string, message: Message) => void;
  setRecommendations: (recommendations: Recommendation[]) => void;
  updateRecommendation: (id: string, updates: Partial<Recommendation>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAICoachStore = create<AICoachState>((set) => ({
  conversations: [],
  currentConversation: null,
  recommendations: [],
  isLoading: false,
  error: null,
  
  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (conversation) => set({ currentConversation: conversation }),
  addMessage: (conversationId, message) => set((state) => ({
    conversations: state.conversations.map(conv =>
      conv.id === conversationId
        ? { ...conv, messages: [...conv.messages, message] }
        : conv
    )
  })),
  setRecommendations: (recommendations) => set({ recommendations }),
  updateRecommendation: (id, updates) => set((state) => ({
    recommendations: state.recommendations.map(rec =>
      rec.id === id ? { ...rec, ...updates } : rec
    )
  })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error })
}));
```

## 6. Integration Patterns

### 6.1 OpenAI Integration
```typescript
// src/lib/openai.ts
export class OpenAIService {
  private client: OpenAI;
  
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  
  async generateCoachingResponse(
    messages: Message[],
    userContext: UserContext
  ): Promise<{
    content: string;
    tokens: number;
    cost: number;
    recommendations?: Recommendation[];
  }> {
    // Implementation with context injection
  }
  
  async analyzeProgress(
    userData: UserProgressData
  ): Promise<{
    insights: string[];
    recommendations: Recommendation[];
    patterns: ProgressPattern[];
  }> {
    // Implementation for progress analysis
  }
  
  async generateRecommendations(
    userProfile: UserProfile,
    currentGoals: Goal[],
    recentActivity: ActivityData
  ): Promise<Recommendation[]> {
    // Implementation for personalized recommendations
  }
}
```

### 6.2 Authentication Integration
```typescript
// src/lib/auth.ts
export const authOptions: NextAuthOptions = {
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        // Implementation
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Implementation
    },
    async session({ session, token }) {
      // Implementation
    }
  },
  pages: {
    signIn: '/auth/signin',
    signUp: '/auth/signup',
    error: '/auth/error'
  }
};
```

### 6.3 Database Integration
```typescript
// src/lib/db.ts
export const db = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Database utilities
export async function withTransaction<T>(
  fn: (tx: PrismaClient) => Promise<T>
): Promise<T> {
  return await db.$transaction(fn);
}

export async function createUserWithProfile(
  userData: CreateUserInput
): Promise<User> {
  return await withTransaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        ...userData,
        dailyMetrics: {
          create: {
            date: new Date(),
            totalFocusTime: 0,
            focusSessionsCount: 0,
            tasksCompleted: 0,
            tasksCreated: 0,
            goalsProgressed: 0,
            goalsCompleted: 0,
            aiInteractions: 0,
            aiRecommendationsReceived: 0,
            aiRecommendationsAccepted: 0
          }
        }
      },
      include: {
        dailyMetrics: true
      }
    });
    
    return user;
  });
}
```

## 7. Development Standards

### 7.1 Code Style Guidelines
```typescript
// ESLint configuration
module.exports = {
  extends: [
    'next/core-web-vitals',
    '@typescript-eslint/recommended',
    'prettier'
  ],
  rules: {
    '@typescript-eslint/no-unused-vars': 'error',
    '@typescript-eslint/explicit-function-return-type': 'warn',
    'prefer-const': 'error',
    'no-var': 'error'
  }
};

// Prettier configuration
module.exports = {
  semi: true,
  trailingComma: 'es5',
  singleQuote: true,
  printWidth: 80,
  tabWidth: 2,
  useTabs: false
};
```

### 7.2 TypeScript Configuration
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/types/*": ["./src/types/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### 7.3 Testing Strategy
```typescript
// Jest configuration
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}'
  ]
};

// Example test
describe('FocusTimer', () => {
  it('should start timer when start button is clicked', async () => {
    const mockOnStart = jest.fn();
    render(
      <FocusTimer
        duration={25}
        onStart={mockOnStart}
        onPause={jest.fn()}
        onStop={jest.fn()}
        onComplete={jest.fn()}
        isActive={false}
        timeRemaining={1500}
        sessionType="focus"
      />
    );
    
    const startButton = screen.getByRole('button', { name: /start/i });
    await userEvent.click(startButton);
    
    expect(mockOnStart).toHaveBeenCalledTimes(1);
  });
});
```

## 8. Performance Optimization

### 8.1 React Optimization
```typescript
// Memoization for expensive components
const ExpensiveChart = React.memo<ChartProps>(({ data, config }) => {
  // Implementation
});

// Custom hooks for data fetching
export const useFocusSessions = (filters: SessionFilters) => {
  return useQuery({
    queryKey: ['focus-sessions', filters],
    queryFn: () => api.focusSessions.list(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000 // 10 minutes
  });
};

// Virtual scrolling for large lists
const VirtualizedTaskList = ({ tasks }: { tasks: Task[] }) => {
  return (
    <FixedSizeList
      height={400}
      itemCount={tasks.length}
      itemSize={60}
      itemData={tasks}
    >
      {TaskRow}
    </FixedSizeList>
  );
};
```

### 8.2 Database Optimization
```typescript
// Query optimization
export const getDashboardData = async (userId: string) => {
  return await db.user.findUnique({
    where: { id: userId },
    include: {
      focusSessions: {
        take: 5,
        orderBy: { createdAt: 'desc' },
        where: { status: 'COMPLETED' }
      },
      tasks: {
        take: 10,
        orderBy: { dueDate: 'asc' },
        where: { status: 'TODO' }
      },
      goals: {
        take: 5,
        orderBy: { updatedAt: 'desc' },
        where: { status: 'ACTIVE' }
      },
      dailyMetrics: {
        take: 7,
        orderBy: { date: 'desc' }
      }
    }
  });
};

// Batch operations
export const updateDailyMetrics = async (updates: DailyMetricUpdate[]) => {
  return await db.$transaction(
    updates.map(update =>
      db.dailyMetric.upsert({
        where: { userId_date: { userId: update.userId, date: update.date } },
        update: update.data,
        create: { userId: update.userId, date: update.date, ...update.data }
      })
    )
  );
};
```

## 9. Security Implementation

### 9.1 Input Validation
```typescript
// Zod schemas for validation
export const createFocusSessionSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  description: z.string().max(500, 'Description too long').optional(),
  duration: z.number().min(1, 'Duration must be at least 1 minute').max(480, 'Duration too long'),
  type: z.enum(['FOCUS', 'BREAK', 'LONG_BREAK', 'CUSTOM']),
  category: z.enum(['CODING', 'LEARNING', 'PLANNING', 'MEETING', 'OTHER']),
  scheduledStartAt: z.date().optional()
});

export const updateUserSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  bio: z.string().max(200).optional(),
  timezone: z.string().optional(),
  focusSessionDuration: z.number().min(5).max(120).optional(),
  breakDuration: z.number().min(1).max(30).optional()
});
```

### 9.2 Rate Limiting
```typescript
// Rate limiting middleware
export const rateLimit = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

export const apiLimiter = rateLimit({
  interval: 15 * 60 * 1000, // 15 minutes
  uniqueTokenPerInterval: 100,
});

// Apply to routes
export const createFocusSession = protectedProcedure
  .use(rateLimit)
  .input(createFocusSessionSchema)
  .mutation(async ({ input, ctx }) => {
    // Implementation
  });
```

### 9.3 Data Sanitization
```typescript
// XSS protection
export const sanitizeInput = (input: string): string => {
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  });
};

// SQL injection protection (handled by Prisma)
export const searchTasks = async (userId: string, query: string) => {
  return await db.task.findMany({
    where: {
      userId,
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } }
      ]
    }
  });
};
```

## 10. Monitoring and Logging

### 10.1 Error Tracking
```typescript
// Error boundary component
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Send to error tracking service
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }

    return this.props.children;
  }
}

// API error handling
export const handleApiError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }
  
  console.error('Unexpected error:', error);
  return new AppError(
    'INTERNAL_ERROR',
    'An unexpected error occurred',
    500
  );
};
```

### 10.2 Performance Monitoring
```typescript
// Performance monitoring
export const trackPerformance = (metric: string, value: number) => {
  // Send to analytics service
  if (typeof window !== 'undefined') {
    window.gtag?.('event', 'timing_complete', {
      name: metric,
      value: value
    });
  }
};

// Custom hook for performance tracking
export const usePerformanceTracking = (componentName: string) => {
  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      trackPerformance(`${componentName}_render`, duration);
    };
  });
};
```

This Technical Design Document provides a comprehensive blueprint for implementing CodeCoach with enterprise-grade standards, focusing on maintainability, performance, and security while supporting our ADHD-friendly user experience goals.
