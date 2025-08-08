# CodeCoach - Test Plan

## 1. Overview

### 1.1 Purpose
This document outlines the comprehensive testing strategy for CodeCoach, ensuring quality, reliability, and user satisfaction across all features and components.

### 1.2 Testing Objectives
- **Quality Assurance**: Ensure all features work as specified
- **User Experience**: Validate ADHD-friendly design principles
- **Performance**: Meet scalability and responsiveness requirements
- **Security**: Protect user data and prevent vulnerabilities
- **Accessibility**: Ensure compliance with WCAG guidelines

### 1.3 Testing Scope
- **Frontend Components**: React components, forms, UI interactions
- **Backend APIs**: tRPC procedures, database operations
- **Integration**: External services (OpenAI, authentication)
- **End-to-End**: Complete user workflows
- **Performance**: Load testing and optimization
- **Security**: Vulnerability assessment and penetration testing

## 2. Testing Strategy

### 2.1 Testing Pyramid
```
                    /\
                   /  \
                  / E2E \
                 /______\
                /        \
               /Integration\
              /____________\
             /              \
            /   Unit Tests   \
           /__________________\
```

### 2.2 Testing Levels

#### Unit Testing (70% of tests)
- **Components**: Individual React components
- **Utilities**: Helper functions and utilities
- **API Procedures**: tRPC procedures in isolation
- **State Management**: Zustand stores and actions

#### Integration Testing (20% of tests)
- **API Integration**: tRPC with database
- **External Services**: OpenAI, authentication providers
- **Component Integration**: Component interactions
- **State Integration**: Store interactions

#### End-to-End Testing (10% of tests)
- **User Workflows**: Complete user journeys
- **Critical Paths**: Core application features
- **Cross-browser**: Browser compatibility
- **Mobile Responsiveness**: Mobile device testing

### 2.3 Testing Approach

#### Test-Driven Development (TDD)
- Write tests before implementation
- Ensure code coverage from the start
- Maintain test quality throughout development

#### Behavior-Driven Development (BDD)
- Focus on user behavior and requirements
- Write tests in natural language
- Align with user stories and acceptance criteria

#### Continuous Testing
- Automated testing in CI/CD pipeline
- Pre-commit hooks for code quality
- Regular test execution and reporting

## 3. Test Cases

### 3.1 Authentication Test Cases

#### User Registration
```typescript
describe('User Registration', () => {
  it('should register a new user with valid credentials', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'SecurePass123!',
      name: 'Test User'
    };
    
    const response = await api.auth.register(userData);
    
    expect(response.success).toBe(true);
    expect(response.data.user.email).toBe(userData.email);
    expect(response.data.user.name).toBe(userData.name);
  });
  
  it('should reject registration with invalid email', async () => {
    const userData = {
      email: 'invalid-email',
      password: 'SecurePass123!',
      name: 'Test User'
    };
    
    await expect(api.auth.register(userData))
      .rejects
      .toThrow('Invalid email format');
  });
  
  it('should reject registration with weak password', async () => {
    const userData = {
      email: 'test@example.com',
      password: '123',
      name: 'Test User'
    };
    
    await expect(api.auth.register(userData))
      .rejects
      .toThrow('Password must be at least 8 characters');
  });
  
  it('should reject duplicate email registration', async () => {
    const userData = {
      email: 'existing@example.com',
      password: 'SecurePass123!',
      name: 'Test User'
    };
    
    // First registration should succeed
    await api.auth.register(userData);
    
    // Second registration should fail
    await expect(api.auth.register(userData))
      .rejects
      .toThrow('Email already exists');
  });
});
```

#### User Login
```typescript
describe('User Login', () => {
  it('should login with valid credentials', async () => {
    const credentials = {
      email: 'test@example.com',
      password: 'SecurePass123!'
    };
    
    const response = await api.auth.login(credentials);
    
    expect(response.success).toBe(true);
    expect(response.data.token).toBeDefined();
    expect(response.data.user.email).toBe(credentials.email);
  });
  
  it('should reject login with invalid credentials', async () => {
    const credentials = {
      email: 'test@example.com',
      password: 'WrongPassword123!'
    };
    
    await expect(api.auth.login(credentials))
      .rejects
      .toThrow('Invalid credentials');
  });
  
  it('should handle OAuth login flows', async () => {
    // Test GitHub OAuth
    const githubResponse = await api.auth.oauth('github', { code: 'test-code' });
    expect(githubResponse.success).toBe(true);
    
    // Test Google OAuth
    const googleResponse = await api.auth.oauth('google', { code: 'test-code' });
    expect(googleResponse.success).toBe(true);
  });
});
```

### 3.2 Focus Session Test Cases

#### Session Creation
```typescript
describe('Focus Session Creation', () => {
  it('should create a focus session with valid data', async () => {
    const sessionData = {
      title: 'Code Review Session',
      description: 'Review pull requests',
      duration: 25,
      type: 'FOCUS',
      category: 'CODING'
    };
    
    const response = await api.focusSessions.create(sessionData);
    
    expect(response.success).toBe(true);
    expect(response.data.title).toBe(sessionData.title);
    expect(response.data.duration).toBe(sessionData.duration);
    expect(response.data.status).toBe('PLANNED');
  });
  
  it('should validate session duration limits', async () => {
    const invalidSession = {
      title: 'Invalid Session',
      duration: 600, // 10 hours - exceeds limit
      type: 'FOCUS',
      category: 'CODING'
    };
    
    await expect(api.focusSessions.create(invalidSession))
      .rejects
      .toThrow('Duration must be between 1 and 480 minutes');
  });
  
  it('should handle session scheduling', async () => {
    const scheduledSession = {
      title: 'Scheduled Session',
      duration: 30,
      type: 'FOCUS',
      category: 'LEARNING',
      scheduledStartAt: new Date(Date.now() + 3600000) // 1 hour from now
    };
    
    const response = await api.focusSessions.create(scheduledSession);
    
    expect(response.data.scheduledStartAt).toBeDefined();
    expect(response.data.status).toBe('PLANNED');
  });
});
```

#### Session Management
```typescript
describe('Focus Session Management', () => {
  it('should start a planned session', async () => {
    const sessionId = 'test-session-id';
    
    const response = await api.focusSessions.update(sessionId, {
      status: 'IN_PROGRESS',
      actualStartAt: new Date()
    });
    
    expect(response.data.status).toBe('IN_PROGRESS');
    expect(response.data.actualStartAt).toBeDefined();
  });
  
  it('should complete a session with ratings', async () => {
    const sessionId = 'test-session-id';
    
    const response = await api.focusSessions.update(sessionId, {
      status: 'COMPLETED',
      actualEndAt: new Date(),
      productivityRating: 4,
      energyLevel: 3
    });
    
    expect(response.data.status).toBe('COMPLETED');
    expect(response.data.productivityRating).toBe(4);
    expect(response.data.energyLevel).toBe(3);
  });
  
  it('should handle session interruption', async () => {
    const sessionId = 'test-session-id';
    
    const response = await api.focusSessions.update(sessionId, {
      status: 'INTERRUPTED',
      actualEndAt: new Date()
    });
    
    expect(response.data.status).toBe('INTERRUPTED');
  });
});
```

### 3.3 AI Coach Test Cases

#### Conversation Management
```typescript
describe('AI Coach Conversations', () => {
  it('should create a new conversation', async () => {
    const conversationData = {
      title: 'Career Planning',
      topic: 'CAREER'
    };
    
    const response = await api.aiCoach.createConversation(conversationData);
    
    expect(response.success).toBe(true);
    expect(response.data.title).toBe(conversationData.title);
    expect(response.data.topic).toBe(conversationData.topic);
  });
  
  it('should send and receive messages', async () => {
    const conversationId = 'test-conversation-id';
    const message = 'I need help with my career goals';
    
    const response = await api.aiCoach.sendMessage(conversationId, message);
    
    expect(response.success).toBe(true);
    expect(response.data.content).toBeDefined();
    expect(response.data.recommendations).toBeDefined();
  });
  
  it('should handle conversation context', async () => {
    const conversationId = 'test-conversation-id';
    
    // Send first message
    await api.aiCoach.sendMessage(conversationId, 'I want to learn React');
    
    // Send follow-up message
    const response = await api.aiCoach.sendMessage(conversationId, 'What should I focus on next?');
    
    expect(response.data.content).toContain('React');
    expect(response.data.content).toContain('next steps');
  });
});
```

#### Recommendations
```typescript
describe('AI Recommendations', () => {
  it('should generate personalized recommendations', async () => {
    const response = await api.aiCoach.getRecommendations({
      limit: 5,
      type: 'SKILL'
    });
    
    expect(response.success).toBe(true);
    expect(response.data.length).toBeLessThanOrEqual(5);
    expect(response.data[0].type).toBe('SKILL');
  });
  
  it('should accept recommendations', async () => {
    const recommendationId = 'test-recommendation-id';
    
    const response = await api.aiCoach.acceptRecommendation(recommendationId, {
      actionTaken: true,
      resultId: 'new-goal-id'
    });
    
    expect(response.success).toBe(true);
    expect(response.data.accepted).toBe(true);
  });
});
```

### 3.4 Analytics Test Cases

#### Daily Metrics
```typescript
describe('Daily Metrics', () => {
  it('should calculate daily focus time', async () => {
    const response = await api.analytics.getDailyMetrics({
      date: new Date()
    });
    
    expect(response.success).toBe(true);
    expect(response.data.totalFocusTime).toBeGreaterThanOrEqual(0);
    expect(response.data.focusSessionsCount).toBeGreaterThanOrEqual(0);
  });
  
  it('should aggregate weekly progress', async () => {
    const response = await api.analytics.getProgressSummary({
      period: 'week'
    });
    
    expect(response.success).toBe(true);
    expect(response.data.weeklyFocusTime).toBeDefined();
    expect(response.data.weeklyTasksCompleted).toBeDefined();
  });
  
  it('should track skill progress', async () => {
    const response = await api.analytics.getSkillAnalytics({
      category: 'TECHNICAL'
    });
    
    expect(response.success).toBe(true);
    expect(response.data.skills).toBeDefined();
    expect(response.data.skills.length).toBeGreaterThan(0);
  });
});
```

### 3.5 UI Component Test Cases

#### FocusTimer Component
```typescript
describe('FocusTimer Component', () => {
  it('should render with correct initial state', () => {
    render(
      <FocusTimer
        duration={25}
        onStart={jest.fn()}
        onPause={jest.fn()}
        onStop={jest.fn()}
        onComplete={jest.fn()}
        isActive={false}
        timeRemaining={1500}
        sessionType="focus"
      />
    );
    
    expect(screen.getByText('25:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
  });
  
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
  
  it('should show pause button when timer is active', () => {
    render(
      <FocusTimer
        duration={25}
        onStart={jest.fn()}
        onPause={jest.fn()}
        onStop={jest.fn()}
        onComplete={jest.fn()}
        isActive={true}
        timeRemaining={1200}
        sessionType="focus"
      />
    );
    
    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
    expect(screen.getByText('20:00')).toBeInTheDocument();
  });
  
  it('should call onComplete when timer reaches zero', () => {
    const mockOnComplete = jest.fn();
    
    render(
      <FocusTimer
        duration={25}
        onStart={jest.fn()}
        onPause={jest.fn()}
        onStop={jest.fn()}
        onComplete={mockOnComplete}
        isActive={true}
        timeRemaining={0}
        sessionType="focus"
      />
    );
    
    expect(mockOnComplete).toHaveBeenCalledTimes(1);
  });
});
```

#### ProgressCard Component
```typescript
describe('ProgressCard Component', () => {
  it('should display progress with correct values', () => {
    render(
      <ProgressCard
        title="Focus Time"
        value={120}
        target={180}
        unit="minutes"
        trend="up"
        trendValue={15}
      />
    );
    
    expect(screen.getByText('Focus Time')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
    expect(screen.getByText('180')).toBeInTheDocument();
    expect(screen.getByText('minutes')).toBeInTheDocument();
  });
  
  it('should show trend indicators', () => {
    const { rerender } = render(
      <ProgressCard
        title="Tasks Completed"
        value={8}
        target={10}
        trend="up"
        trendValue={2}
      />
    );
    
    expect(screen.getByTestId('trend-up')).toBeInTheDocument();
    
    rerender(
      <ProgressCard
        title="Tasks Completed"
        value={6}
        target={10}
        trend="down"
        trendValue={1}
      />
    );
    
    expect(screen.getByTestId('trend-down')).toBeInTheDocument();
  });
  
  it('should apply correct color schemes', () => {
    const { rerender } = render(
      <ProgressCard
        title="Success Metric"
        value={90}
        target={100}
        color="success"
      />
    );
    
    expect(screen.getByTestId('progress-card')).toHaveClass('border-green-200');
    
    rerender(
      <ProgressCard
        title="Warning Metric"
        value={60}
        target={100}
        color="warning"
      />
    );
    
    expect(screen.getByTestId('progress-card')).toHaveClass('border-yellow-200');
  });
});
```

## 4. Testing Tools

### 4.1 Unit Testing
```json
{
  "jest": "^29.0.0",
  "@testing-library/react": "^14.0.0",
  "@testing-library/jest-dom": "^6.0.0",
  "@testing-library/user-event": "^14.0.0",
  "jest-environment-jsdom": "^29.0.0"
}
```

### 4.2 Integration Testing
```json
{
  "@trpc/testing": "^10.0.0",
  "supertest": "^6.0.0",
  "testcontainers": "^9.0.0"
}
```

### 4.3 End-to-End Testing
```json
{
  "playwright": "^1.40.0",
  "@playwright/test": "^1.40.0"
}
```

### 4.4 Performance Testing
```json
{
  "artillery": "^2.0.0",
  "k6": "^0.45.0"
}
```

### 4.5 Test Configuration

#### Jest Configuration
```javascript
// jest.config.js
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
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,jsx,ts,tsx}'
  ]
};
```

#### Playwright Configuration
```javascript
// playwright.config.js
module.exports = {
  testDir: './tests/e2e',
  timeout: 30000,
  expect: {
    timeout: 5000
  },
  use: {
    baseURL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] }
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] }
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] }
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] }
    }
  ]
};
```

## 5. Quality Metrics

### 5.1 Code Coverage Targets
- **Overall Coverage**: 80% minimum
- **Critical Paths**: 95% minimum
- **Business Logic**: 90% minimum
- **UI Components**: 75% minimum

### 5.2 Performance Metrics
- **Page Load Time**: < 2 seconds
- **Time to Interactive**: < 3 seconds
- **API Response Time**: < 500ms
- **Database Query Time**: < 100ms

### 5.3 Accessibility Metrics
- **WCAG 2.1 AA Compliance**: 100%
- **Keyboard Navigation**: Fully functional
- **Screen Reader Compatibility**: Verified
- **Color Contrast**: Meets standards

### 5.4 Security Metrics
- **Vulnerability Scan**: Zero critical/high issues
- **OWASP Top 10**: All addressed
- **Authentication**: Secure implementation
- **Data Protection**: Encrypted at rest and in transit

## 6. Testing Workflow

### 6.1 Development Workflow
```mermaid
graph TD
    A[Write Test] --> B[Run Test]
    B --> C{Test Pass?}
    C -->|No| D[Write Implementation]
    C -->|Yes| E[Refactor]
    D --> B
    E --> B
```

### 6.2 CI/CD Pipeline
```yaml
# .github/workflows/test.yml
name: Test Suite

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linting
      run: npm run lint
    
    - name: Run type checking
      run: npm run type-check
    
    - name: Run unit tests
      run: npm run test:unit
    
    - name: Run integration tests
      run: npm run test:integration
    
    - name: Generate coverage report
      run: npm run test:coverage
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage/lcov.info
```

### 6.3 Test Execution Commands
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:unit": "jest --testPathPattern=unit",
    "test:integration": "jest --testPathPattern=integration",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:performance": "k6 run tests/performance/load-test.js",
    "test:security": "npm audit && snyk test"
  }
}
```

## 7. Test Data Management

### 7.1 Test Database
```typescript
// tests/utils/test-db.ts
export const setupTestDatabase = async () => {
  const testDb = new PrismaClient({
    datasources: {
      db: {
        url: process.env.TEST_DATABASE_URL
      }
    }
  });
  
  // Clean database
  await testDb.$transaction([
    testDb.dailyMetric.deleteMany(),
    testDb.conversation.deleteMany(),
    testDb.focusSession.deleteMany(),
    testDb.task.deleteMany(),
    testDb.goal.deleteMany(),
    testDb.user.deleteMany()
  ]);
  
  return testDb;
};

export const createTestUser = async (db: PrismaClient, userData?: Partial<User>) => {
  return await db.user.create({
    data: {
      email: 'test@example.com',
      hashedPassword: await hash('password123', 10),
      name: 'Test User',
      ...userData
    }
  });
};
```

### 7.2 Mock Data
```typescript
// tests/mocks/data.ts
export const mockUser: User = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  createdAt: new Date(),
  updatedAt: new Date()
};

export const mockFocusSession: FocusSession = {
  id: 'session-1',
  userId: 'user-1',
  title: 'Test Session',
  duration: 25,
  type: 'FOCUS',
  category: 'CODING',
  status: 'PLANNED',
  createdAt: new Date(),
  updatedAt: new Date()
};

export const mockGoal: Goal = {
  id: 'goal-1',
  userId: 'user-1',
  title: 'Learn React',
  description: 'Master React fundamentals',
  targetDate: new Date(Date.now() + 86400000 * 30), // 30 days
  progress: 0,
  status: 'ACTIVE',
  createdAt: new Date(),
  updatedAt: new Date()
};
```

## 8. Bug Tracking and Reporting

### 8.1 Bug Severity Levels
- **Critical**: Application crashes, data loss, security vulnerabilities
- **High**: Major functionality broken, significant user impact
- **Medium**: Minor functionality issues, workarounds available
- **Low**: Cosmetic issues, minor UX problems

### 8.2 Bug Report Template
```markdown
## Bug Report

### Summary
Brief description of the issue

### Steps to Reproduce
1. Step 1
2. Step 2
3. Step 3

### Expected Behavior
What should happen

### Actual Behavior
What actually happens

### Environment
- Browser: Chrome 120.0.0
- OS: Windows 11
- Device: Desktop

### Screenshots
[If applicable]

### Console Logs
[If applicable]

### Additional Context
Any other relevant information
```

## 9. Test Automation Strategy

### 9.1 Automated Test Categories
- **Smoke Tests**: Critical functionality verification
- **Regression Tests**: Previously fixed bugs
- **Performance Tests**: Load and stress testing
- **Security Tests**: Vulnerability scanning
- **Accessibility Tests**: WCAG compliance

### 9.2 Test Scheduling
- **Pre-commit**: Linting, type checking, unit tests
- **Pull Request**: Full test suite execution
- **Nightly**: End-to-end and performance tests
- **Weekly**: Security and accessibility audits

### 9.3 Test Maintenance
- **Test Review**: Monthly review of test effectiveness
- **Test Refactoring**: Quarterly cleanup and optimization
- **Test Documentation**: Continuous updates
- **Test Metrics**: Regular reporting and analysis

This Test Plan provides a comprehensive framework for ensuring CodeCoach meets the highest quality standards while supporting our ADHD-friendly user experience goals.
