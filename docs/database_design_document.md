# CodeCoach - Database Design Document

## 1. Overview

### 1.1 Database Philosophy
The database design for CodeCoach prioritizes:
- **Data Integrity**: Consistent and reliable data storage
- **Performance**: Optimized queries for real-time interactions
- **Scalability**: Support for growing user base and data volume
- **Privacy**: Secure handling of sensitive user information
- **Flexibility**: Adaptable to feature evolution

### 1.2 Database Technology
- **Primary Database**: PostgreSQL 15+
- **ORM**: Prisma
- **Caching Layer**: Redis
- **Connection Pooling**: PgBouncer
- **Backup Strategy**: Automated daily backups

## 2. Data Models

### 2.1 Core Entities

#### User Entity
Stores user authentication and profile information.

```typescript
User {
  id: String (UUID, Primary Key)
  email: String (Unique, Not Null)
  username: String (Unique, Nullable)
  name: String (Nullable)
  avatar: String (URL, Nullable)
  
  // Authentication
  emailVerified: DateTime (Nullable)
  hashedPassword: String (Nullable) // For email/password auth
  
  // Profile
  bio: String (Nullable)
  timezone: String (Default: UTC)
  language: String (Default: en)
  
  // ADHD-specific preferences
  focusSessionDuration: Int (Default: 25) // minutes
  breakDuration: Int (Default: 5) // minutes
  longBreakDuration: Int (Default: 15) // minutes
  sessionsUntilLongBreak: Int (Default: 4)
  
  // Notifications
  emailNotifications: Boolean (Default: true)
  pushNotifications: Boolean (Default: true)
  
  // Subscription
  subscriptionTier: Enum (FREE, PRO, ENTERPRISE)
  subscriptionStatus: Enum (ACTIVE, CANCELED, EXPIRED)
  subscriptionEndsAt: DateTime (Nullable)
  
  // Timestamps
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
  lastActiveAt: DateTime (Nullable)
}
```

#### Account Entity
OAuth provider accounts linked to users.

```typescript
Account {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  type: String (oauth, email)
  provider: String (github, google, credentials)
  providerAccountId: String
  refresh_token: String (Nullable)
  access_token: String (Nullable)
  expires_at: Int (Nullable)
  token_type: String (Nullable)
  scope: String (Nullable)
  id_token: String (Nullable)
  session_state: String (Nullable)
  
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
  
  // Unique constraint on provider + providerAccountId
}
```

#### Session Entity
User authentication sessions.

```typescript
Session {
  id: String (UUID, Primary Key)
  sessionToken: String (Unique, Not Null)
  userId: String (Foreign Key -> User.id)
  expires: DateTime (Not Null)
  
  createdAt: DateTime (Default: now())
}
```

### 2.2 Focus & Productivity Entities

#### FocusSession Entity
Individual focus/work sessions.

```typescript
FocusSession {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  
  // Session details
  title: String (Not Null)
  description: String (Nullable)
  duration: Int (minutes, Not Null)
  actualDuration: Int (minutes, Nullable) // if session ended early/late
  
  // Session type
  type: Enum (FOCUS, BREAK, LONG_BREAK, CUSTOM)
  category: Enum (CODING, LEARNING, PLANNING, MEETING, OTHER)
  
  // Status
  status: Enum (PLANNED, IN_PROGRESS, COMPLETED, INTERRUPTED, CANCELED)
  
  // Productivity metrics
  distractionCount: Int (Default: 0)
  productivityRating: Int (1-5, Nullable) // User self-assessment
  energyLevel: Int (1-5, Nullable) // User energy before session
  
  // Timestamps
  scheduledStartAt: DateTime (Nullable)
  actualStartAt: DateTime (Nullable)
  actualEndAt: DateTime (Nullable)
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
}
```

#### Task Entity
Individual tasks and to-dos.

```typescript
Task {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  focusSessionId: String (Foreign Key -> FocusSession.id, Nullable)
  goalId: String (Foreign Key -> Goal.id, Nullable)
  
  // Task details
  title: String (Not Null)
  description: String (Nullable)
  priority: Enum (LOW, MEDIUM, HIGH, URGENT)
  difficulty: Int (1-5, Nullable) // User-estimated difficulty
  estimatedDuration: Int (minutes, Nullable)
  actualDuration: Int (minutes, Nullable)
  
  // Status
  status: Enum (TODO, IN_PROGRESS, COMPLETED, CANCELED)
  completedAt: DateTime (Nullable)
  
  // Organization
  tags: String[] (Array of tags)
  category: String (Nullable)
  
  // Timestamps
  dueDate: DateTime (Nullable)
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
}
```

#### Subtask Entity
Breakdown of larger tasks.

```typescript
Subtask {
  id: String (UUID, Primary Key)
  taskId: String (Foreign Key -> Task.id)
  
  title: String (Not Null)
  description: String (Nullable)
  order: Int (Not Null) // For ordering subtasks
  status: Enum (TODO, COMPLETED)
  completedAt: DateTime (Nullable)
  
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
}
```

### 2.3 Career Development Entities

#### Goal Entity
Career and learning goals.

```typescript
Goal {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  parentGoalId: String (Foreign Key -> Goal.id, Nullable) // For sub-goals
  
  // Goal details
  title: String (Not Null)
  description: String (Nullable)
  category: Enum (SKILL, CAREER, PROJECT, LEARNING, PERSONAL)
  type: Enum (SHORT_TERM, LONG_TERM, MILESTONE)
  
  // Progress tracking
  status: Enum (ACTIVE, COMPLETED, PAUSED, CANCELED)
  progress: Float (0-100, Default: 0) // Percentage completion
  
  // Success criteria
  successCriteria: String (Nullable) // What defines completion
  measurable: Boolean (Default: false) // Is this quantifiable?
  targetValue: Float (Nullable) // For measurable goals
  currentValue: Float (Default: 0) // Current progress value
  unit: String (Nullable) // Unit of measurement
  
  // Timeline
  targetDate: DateTime (Nullable)
  completedAt: DateTime (Nullable)
  
  // Timestamps
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
}
```

#### Skill Entity
Skills and competencies tracking.

```typescript
Skill {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  
  // Skill details
  name: String (Not Null)
  category: Enum (TECHNICAL, SOFT, DOMAIN, TOOL, LANGUAGE)
  subcategory: String (Nullable) // e.g., "Frontend", "Backend"
  
  // Proficiency tracking
  currentLevel: Int (1-10, Default: 1) // Current skill level
  targetLevel: Int (1-10, Nullable) // Desired skill level
  
  // Learning tracking
  hoursSpent: Float (Default: 0) // Total learning hours
  lastPracticedAt: DateTime (Nullable)
  
  // Validation
  isVerified: Boolean (Default: false) // External validation
  verificationSource: String (Nullable) // Certificate, test, etc.
  
  // Timestamps
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
}
```

#### SkillProgress Entity
Historical skill development tracking.

```typescript
SkillProgress {
  id: String (UUID, Primary Key)
  skillId: String (Foreign Key -> Skill.id)
  userId: String (Foreign Key -> User.id)
  
  // Progress details
  previousLevel: Int (1-10)
  newLevel: Int (1-10)
  hoursSpent: Float // Hours spent in this period
  
  // Context
  source: Enum (SELF_ASSESSMENT, PRACTICE, PROJECT, COURSE, CERTIFICATION)
  notes: String (Nullable)
  
  createdAt: DateTime (Default: now())
}
```

### 2.4 AI Coaching Entities

#### Conversation Entity
AI coaching conversations.

```typescript
Conversation {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  
  // Conversation details
  title: String (Auto-generated or user-set)
  topic: Enum (CAREER, FOCUS, GOALS, SKILLS, PRODUCTIVITY, GENERAL)
  status: Enum (ACTIVE, ARCHIVED, DELETED)
  
  // Context
  contextData: Json (Nullable) // Relevant user data for context
  
  // Timestamps
  lastMessageAt: DateTime (Nullable)
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
}
```

#### Message Entity
Individual messages in conversations.

```typescript
Message {
  id: String (UUID, Primary Key)
  conversationId: String (Foreign Key -> Conversation.id)
  
  // Message details
  role: Enum (USER, ASSISTANT, SYSTEM)
  content: String (Not Null)
  
  // AI-specific data
  model: String (Nullable) // AI model used
  tokens: Int (Nullable) // Token count
  cost: Float (Nullable) // API cost
  
  // Feedback
  rating: Int (1-5, Nullable) // User rating of AI response
  feedback: String (Nullable) // User feedback
  
  createdAt: DateTime (Default: now())
}
```

#### Recommendation Entity
AI-generated recommendations.

```typescript
Recommendation {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  conversationId: String (Foreign Key -> Conversation.id, Nullable)
  
  // Recommendation details
  type: Enum (GOAL, TASK, SKILL, RESOURCE, HABIT)
  title: String (Not Null)
  description: String (Not Null)
  reasoning: String (Nullable) // Why this recommendation
  
  // Priority and relevance
  priority: Int (1-5, Default: 3)
  relevanceScore: Float (0-1, Nullable)
  
  // Status
  status: Enum (PENDING, ACCEPTED, REJECTED, COMPLETED)
  userFeedback: String (Nullable)
  
  // Implementation
  actionTaken: Boolean (Default: false)
  resultId: String (Nullable) // ID of created goal/task/etc.
  
  // Timestamps
  expiresAt: DateTime (Nullable)
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
}
```

### 2.5 Analytics & Metrics Entities

#### DailyMetric Entity
Daily aggregated metrics for performance tracking.

```typescript
DailyMetric {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  date: Date (Not Null) // Date for these metrics
  
  // Focus metrics
  totalFocusTime: Int (minutes, Default: 0)
  focusSessionsCount: Int (Default: 0)
  averageSessionDuration: Float (Nullable)
  distractionsCount: Int (Default: 0)
  
  // Task metrics
  tasksCompleted: Int (Default: 0)
  tasksCreated: Int (Default: 0)
  averageTaskDuration: Float (Nullable)
  
  // Goal progress
  goalsProgressed: Int (Default: 0) // Goals with progress today
  goalsCompleted: Int (Default: 0)
  
  // AI interaction
  aiInteractions: Int (Default: 0)
  aiRecommendationsReceived: Int (Default: 0)
  aiRecommendationsAccepted: Int (Default: 0)
  
  // User ratings
  productivityRating: Float (Nullable) // Daily self-assessment
  energyLevel: Float (Nullable) // Average energy level
  
  createdAt: DateTime (Default: now())
  updatedAt: DateTime (Auto-update)
  
  // Unique constraint on userId + date
}
```

#### Achievement Entity
User achievements and milestones.

```typescript
Achievement {
  id: String (UUID, Primary Key)
  userId: String (Foreign Key -> User.id)
  
  // Achievement details
  type: Enum (STREAK, MILESTONE, GOAL, SKILL, PRODUCTIVITY)
  title: String (Not Null)
  description: String (Not Null)
  icon: String (Nullable) // Achievement icon/badge
  
  // Achievement data
  value: Float (Nullable) // Achievement value (e.g., 30 for 30-day streak)
  threshold: Float (Nullable) // Required threshold
  category: String (Nullable)
  
  // Status
  isUnlocked: Boolean (Default: false)
  unlockedAt: DateTime (Nullable)
  
  // Rarity
  rarity: Enum (COMMON, UNCOMMON, RARE, EPIC, LEGENDARY)
  
  createdAt: DateTime (Default: now())
}
```

## 3. Entity Relationships

### 3.1 Core Relationships

1. **User-Centric Design**: All entities relate back to the User entity
2. **Hierarchical Goals**: Goals can have parent-child relationships
3. **Session-Task Association**: Tasks can be linked to focus sessions
4. **Skill Progression**: Historical tracking through SkillProgress
5. **AI Context**: Conversations generate recommendations

### 3.2 Key Relationships

- **User → FocusSession** (1:N): Users create multiple focus sessions
- **User → Goal** (1:N): Users set multiple goals
- **Goal → Task** (1:N): Goals contain multiple tasks
- **Task → Subtask** (1:N): Tasks break down into subtasks
- **User → Skill** (1:N): Users track multiple skills
- **Skill → SkillProgress** (1:N): Skills have progress history
- **User → Conversation** (1:N): Users have AI conversations
- **Conversation → Message** (1:N): Conversations contain messages
- **User → DailyMetric** (1:N): Daily aggregated metrics per user

## 4. Database Schema (Prisma)

### 4.1 Core Schema

```prisma
// User management
model User {
  id                    String    @id @default(cuid())
  email                 String    @unique
  username              String?   @unique
  name                  String?
  avatar                String?
  emailVerified         DateTime?
  hashedPassword        String?
  
  // Profile preferences
  bio                   String?
  timezone              String    @default("UTC")
  language              String    @default("en")
  
  // ADHD-specific settings
  focusSessionDuration  Int       @default(25)
  breakDuration         Int       @default(5)
  longBreakDuration     Int       @default(15)
  sessionsUntilLongBreak Int      @default(4)
  
  // Notifications
  emailNotifications    Boolean   @default(true)
  pushNotifications     Boolean   @default(true)
  
  // Subscription
  subscriptionTier      SubscriptionTier @default(FREE)
  subscriptionStatus    SubscriptionStatus @default(ACTIVE)
  subscriptionEndsAt    DateTime?
  
  // Timestamps
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt
  lastActiveAt          DateTime?
  
  // Relations
  accounts              Account[]
  sessions              Session[]
  focusSessions         FocusSession[]
  tasks                 Task[]
  goals                 Goal[]
  skills                Skill[]
  conversations         Conversation[]
  dailyMetrics          DailyMetric[]
  achievements          Achievement[]
  skillProgress         SkillProgress[]
  recommendations       Recommendation[]
  
  @@map("users")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  
  createdAt    DateTime @default(now())
  
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@map("sessions")
}
```

### 4.2 Focus & Productivity Schema

```prisma
model FocusSession {
  id                String            @id @default(cuid())
  userId            String
  title             String
  description       String?
  duration          Int               // minutes
  actualDuration    Int?              // actual time spent
  
  type              FocusSessionType
  category          SessionCategory
  status            SessionStatus
  
  distractionCount  Int               @default(0)
  productivityRating Int?             // 1-5
  energyLevel       Int?              // 1-5
  
  scheduledStartAt  DateTime?
  actualStartAt     DateTime?
  actualEndAt       DateTime?
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt
  
  user              User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks             Task[]
  
  @@map("focus_sessions")
}

model Task {
  id                String     @id @default(cuid())
  userId            String
  focusSessionId    String?
  goalId            String?
  
  title             String
  description       String?
  priority          Priority
  difficulty        Int?       // 1-5
  estimatedDuration Int?       // minutes
  actualDuration    Int?       // minutes
  
  status            TaskStatus
  completedAt       DateTime?
  
  tags              String[]
  category          String?
  
  dueDate           DateTime?
  createdAt         DateTime   @default(now())
  updatedAt         DateTime   @updatedAt
  
  user              User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  focusSession      FocusSession? @relation(fields: [focusSessionId], references: [id])
  goal              Goal?      @relation(fields: [goalId], references: [id])
  subtasks          Subtask[]
  
  @@map("tasks")
}

model Subtask {
  id          String      @id @default(cuid())
  taskId      String
  title       String
  description String?
  order       Int
  status      SubtaskStatus
  completedAt DateTime?
  
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  
  task        Task        @relation(fields: [taskId], references: [id], onDelete: Cascade)
  
  @@map("subtasks")
}
```

### 4.3 Career Development Schema

```prisma
model Goal {
  id              String     @id @default(cuid())
  userId          String
  parentGoalId    String?
  
  title           String
  description     String?
  category        GoalCategory
  type            GoalType
  
  status          GoalStatus
  progress        Float      @default(0) // 0-100
  
  successCriteria String?
  measurable      Boolean    @default(false)
  targetValue     Float?
  currentValue    Float      @default(0)
  unit            String?
  
  targetDate      DateTime?
  completedAt     DateTime?
  
  createdAt       DateTime   @default(now())
  updatedAt       DateTime   @updatedAt
  
  user            User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  parentGoal      Goal?      @relation("GoalHierarchy", fields: [parentGoalId], references: [id])
  subGoals        Goal[]     @relation("GoalHierarchy")
  tasks           Task[]
  
  @@map("goals")
}

model Skill {
  id                  String          @id @default(cuid())
  userId              String
  
  name                String
  category            SkillCategory
  subcategory         String?
  
  currentLevel        Int             @default(1) // 1-10
  targetLevel         Int?            // 1-10
  
  hoursSpent          Float           @default(0)
  lastPracticedAt     DateTime?
  
  isVerified          Boolean         @default(false)
  verificationSource  String?
  
  createdAt           DateTime        @default(now())
  updatedAt           DateTime        @updatedAt
  
  user                User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  progress            SkillProgress[]
  
  @@map("skills")
}

model SkillProgress {
  id            String              @id @default(cuid())
  skillId       String
  userId        String
  
  previousLevel Int                 // 1-10
  newLevel      Int                 // 1-10
  hoursSpent    Float
  
  source        ProgressSource
  notes         String?
  
  createdAt     DateTime            @default(now())
  
  skill         Skill               @relation(fields: [skillId], references: [id], onDelete: Cascade)
  user          User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@map("skill_progress")
}
```

### 4.4 AI Coaching Schema

```prisma
model Conversation {
  id              String           @id @default(cuid())
  userId          String
  
  title           String
  topic           ConversationTopic
  status          ConversationStatus
  
  contextData     Json?
  
  lastMessageAt   DateTime?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
  
  user            User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  messages        Message[]
  recommendations Recommendation[]
  
  @@map("conversations")
}

model Message {
  id             String       @id @default(cuid())
  conversationId String
  
  role           MessageRole
  content        String
  
  model          String?
  tokens         Int?
  cost           Float?
  
  rating         Int?         // 1-5
  feedback       String?
  
  createdAt      DateTime     @default(now())
  
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  
  @@map("messages")
}

model Recommendation {
  id               String              @id @default(cuid())
  userId           String
  conversationId   String?
  
  type             RecommendationType
  title            String
  description      String
  reasoning        String?
  
  priority         Int                 @default(3) // 1-5
  relevanceScore   Float?              // 0-1
  
  status           RecommendationStatus
  userFeedback     String?
  
  actionTaken      Boolean             @default(false)
  resultId         String?
  
  expiresAt        DateTime?
  createdAt        DateTime            @default(now())
  updatedAt        DateTime            @updatedAt
  
  user             User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  conversation     Conversation?       @relation(fields: [conversationId], references: [id])
  
  @@map("recommendations")
}
```

### 4.5 Analytics Schema

```prisma
model DailyMetric {
  id                          String   @id @default(cuid())
  userId                      String
  date                        DateTime @db.Date
  
  // Focus metrics
  totalFocusTime              Int      @default(0) // minutes
  focusSessionsCount          Int      @default(0)
  averageSessionDuration      Float?
  distractionsCount           Int      @default(0)
  
  // Task metrics
  tasksCompleted              Int      @default(0)
  tasksCreated                Int      @default(0)
  averageTaskDuration         Float?
  
  // Goal progress
  goalsProgressed             Int      @default(0)
  goalsCompleted              Int      @default(0)
  
  // AI interaction
  aiInteractions              Int      @default(0)
  aiRecommendationsReceived   Int      @default(0)
  aiRecommendationsAccepted   Int      @default(0)
  
  // User ratings
  productivityRating          Float?
  energyLevel                 Float?
  
  createdAt                   DateTime @default(now())
  updatedAt                   DateTime @updatedAt
  
  user                        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([userId, date])
  @@map("daily_metrics")
}

model Achievement {
  id          String           @id @default(cuid())
  userId      String
  
  type        AchievementType
  title       String
  description String
  icon        String?
  
  value       Float?
  threshold   Float?
  category    String?
  
  isUnlocked  Boolean          @default(false)
  unlockedAt  DateTime?
  
  rarity      AchievementRarity
  
  createdAt   DateTime         @default(now())
  
  user        User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@map("achievements")
}
```

### 4.6 Enums

```prisma
enum SubscriptionTier {
  FREE
  PRO
  ENTERPRISE
}

enum SubscriptionStatus {
  ACTIVE
  CANCELED
  EXPIRED
  PAST_DUE
}

enum FocusSessionType {
  FOCUS
  BREAK
  LONG_BREAK
  CUSTOM
}

enum SessionCategory {
  CODING
  LEARNING
  PLANNING
  MEETING
  DESIGN
  RESEARCH
  OTHER
}

enum SessionStatus {
  PLANNED
  IN_PROGRESS
  COMPLETED
  INTERRUPTED
  CANCELED
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  COMPLETED
  CANCELED
}

enum SubtaskStatus {
  TODO
  COMPLETED
}

enum GoalCategory {
  SKILL
  CAREER
  PROJECT
  LEARNING
  PERSONAL
  HEALTH
}

enum GoalType {
  SHORT_TERM
  LONG_TERM
  MILESTONE
}

enum GoalStatus {
  ACTIVE
  COMPLETED
  PAUSED
  CANCELED
}

enum SkillCategory {
  TECHNICAL
  SOFT
  DOMAIN
  TOOL
  LANGUAGE
}

enum ProgressSource {
  SELF_ASSESSMENT
  PRACTICE
  PROJECT
  COURSE
  CERTIFICATION
  MENTOR_FEEDBACK
}

enum ConversationTopic {
  CAREER
  FOCUS
  GOALS
  SKILLS
  PRODUCTIVITY
  GENERAL
}

enum ConversationStatus {
  ACTIVE
  ARCHIVED
  DELETED
}

enum MessageRole {
  USER
  ASSISTANT
  SYSTEM
}

enum RecommendationType {
  GOAL
  TASK
  SKILL
  RESOURCE
  HABIT
  FOCUS_TECHNIQUE
}

enum RecommendationStatus {
  PENDING
  ACCEPTED
  REJECTED
  COMPLETED
  EXPIRED
}

enum AchievementType {
  STREAK
  MILESTONE
  GOAL
  SKILL
  PRODUCTIVITY
  CONSISTENCY
}

enum AchievementRarity {
  COMMON
  UNCOMMON
  RARE
  EPIC
  LEGENDARY
}
```

## 5. Indexing Strategy

### 5.1 Primary Indexes
- All primary keys (UUID) have automatic indexes
- Unique constraints create automatic indexes

### 5.2 Performance Indexes
```sql
-- User lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_last_active ON users(last_active_at);

-- Session queries
CREATE INDEX idx_focus_sessions_user_created ON focus_sessions(user_id, created_at DESC);
CREATE INDEX idx_focus_sessions_status ON focus_sessions(status);
CREATE INDEX idx_focus_sessions_date_range ON focus_sessions(actual_start_at, actual_end_at);

-- Task management
CREATE INDEX idx_tasks_user_status ON tasks(user_id, status);
CREATE INDEX idx_tasks_goal ON tasks(goal_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_priority ON tasks(priority);

-- Goal tracking
CREATE INDEX idx_goals_user_status ON goals(user_id, status);
CREATE INDEX idx_goals_parent ON goals(parent_goal_id);
CREATE INDEX idx_goals_target_date ON goals(target_date);

-- Skill development
CREATE INDEX idx_skills_user_category ON skills(user_id, category);
CREATE INDEX idx_skill_progress_skill_created ON skill_progress(skill_id, created_at DESC);

-- AI conversations
CREATE INDEX idx_conversations_user_updated ON conversations(user_id, updated_at DESC);
CREATE INDEX idx_messages_conversation_created ON messages(conversation_id, created_at);

-- Analytics
CREATE INDEX idx_daily_metrics_user_date ON daily_metrics(user_id, date DESC);
CREATE INDEX idx_achievements_user_unlocked ON achievements(user_id, unlocked_at DESC);
```

### 5.3 Composite Indexes
```sql
-- Performance-critical queries
CREATE INDEX idx_tasks_user_status_priority ON tasks(user_id, status, priority);
CREATE INDEX idx_focus_sessions_user_type_status ON focus_sessions(user_id, type, status);
CREATE INDEX idx_goals_user_category_status ON goals(user_id, category, status);
```

## 6. Data Migration Strategy

### 6.1 Migration Principles
- **Backward Compatibility**: Never break existing functionality
- **Zero Downtime**: Use online schema changes
- **Data Integrity**: Validate all migrations
- **Rollback Plan**: Always have rollback procedures

### 6.2 Migration Process
1. **Schema Changes**: Use Prisma migrations
2. **Data Transformations**: Separate data migration scripts
3. **Validation**: Post-migration data integrity checks
4. **Monitoring**: Track migration performance and errors

### 6.3 Version Control
- All schema changes in version control
- Migration scripts with rollback procedures
- Environment-specific migration tracking
- Automated migration testing

## 7. Backup and Recovery

### 7.1 Backup Strategy
- **Daily Backups**: Automated full database backups
- **Point-in-Time Recovery**: Transaction log backups
- **Cross-Region**: Geo-replicated backups
- **Retention**: 30-day backup retention

### 7.2 Recovery Procedures
- **RTO**: Recovery Time Objective < 4 hours
- **RPO**: Recovery Point Objective < 1 hour
- **Testing**: Monthly recovery testing
- **Documentation**: Detailed recovery procedures

## 8. Performance Considerations

### 8.1 Query Optimization
- Use appropriate indexes for common queries
- Avoid N+1 queries with proper relations
- Implement query result caching
- Monitor slow queries

### 8.2 Data Growth Management
- Archive old data (> 2 years)
- Partition large tables by date
- Implement data retention policies
- Monitor database size growth

### 8.3 Connection Management
- Use connection pooling (PgBouncer)
- Optimize connection limits
- Implement connection retry logic
- Monitor connection usage
