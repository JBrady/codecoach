# CodeCoach - ADHD-Friendly Productivity App

CodeCoach is a modern, ADHD-friendly career and business coaching web application designed specifically for developers. It combines focus techniques, productivity tracking, and AI-powered coaching to help developers with ADHD stay focused and achieve their goals.

## 🚀 Features

### Core Features (Phase 1)
- **Focus Timer**: Pomodoro-style timer with customizable sessions
- **Progress Tracking**: Visual progress cards and statistics
- **ADHD-Friendly UI**: Clean, distraction-free interface
- **Session Management**: Track focus sessions, breaks, and productivity metrics

### Planned Features (Future Phases)
- **AI Coaching**: Personalized advice and guidance
- **Goal Setting**: Set and track career and learning goals
- **Task Management**: ADHD-friendly task organization
- **Analytics Dashboard**: Detailed productivity insights
- **Team Collaboration**: Share progress with coaches/mentors

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **Backend**: tRPC, Prisma ORM, PostgreSQL
- **Authentication**: NextAuth.js
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Notifications**: Sonner

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database
- Environment variables configured

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd codecoach
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
codecoach/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (dashboard)/       # Protected dashboard routes
│   │   ├── api/               # API routes
│   │   └── globals.css        # Global styles
│   ├── components/            # Reusable components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── features/         # Feature-specific components
│   │   └── forms/            # Form components
│   ├── lib/                  # Utility libraries
│   ├── server/               # tRPC server
│   ├── stores/               # State management (Zustand)
│   └── types/                # TypeScript type definitions
├── prisma/                   # Database schema and migrations
├── docs/                     # Documentation
└── tests/                    # Test files
```

## 🎯 ADHD-Friendly Design Principles

- **Minimal Distractions**: Clean, focused interface
- **Clear Visual Hierarchy**: Easy-to-scan layouts
- **Consistent Patterns**: Predictable interactions
- **Progress Visualization**: Clear feedback on achievements
- **Flexible Workflows**: Adapt to individual preferences
- **Gentle Reminders**: Supportive notifications

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Database Management

- `npx prisma studio` - Open Prisma Studio
- `npx prisma generate` - Generate Prisma client
- `npx prisma db push` - Push schema changes to database
- `npx prisma migrate dev` - Create and apply migrations

## 📚 Documentation

Comprehensive documentation is available in the `/docs` folder:

- [Business Requirements Document](docs/business_requirements_document.md)
- [Technical Design Document](docs/technical_design_document.md)
- [Database Design Document](docs/database_design_document.md)
- [Architectural Design Document](docs/architectural_design_document.md)
- [User Stories and Use Cases](docs/user_stories_and_use_cases.md)

## 🤝 Contributing

This is a personal project, but contributions are welcome! Please read the documentation first to understand the project structure and goals.

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support or questions, please refer to the documentation or create an issue in the repository.

---

**Built with ❤️ for developers with ADHD**
