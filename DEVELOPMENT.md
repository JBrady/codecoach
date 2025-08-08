# CodeCoach Development Guide

This guide will help you get CodeCoach running locally for development.

## 🚀 Quick Start

### 1. Prerequisites

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **PostgreSQL** - [Download here](https://www.postgresql.org/download/) or use [Supabase](https://supabase.com/) (free tier)
- **Git** - [Download here](https://git-scm.com/)

### 2. Clone and Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd codecoach

# Install dependencies
npm install
```

### 3. Environment Setup

```bash
# Copy the environment template
cp env.example .env.local

# Edit .env.local with your configuration
```

**Required Environment Variables:**

```env
# Database (PostgreSQL)
DATABASE_URL="postgresql://username:password@localhost:5432/codecoach"

# NextAuth.js (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# OAuth Providers (optional for development)
GITHUB_ID="your-github-client-id"
GITHUB_SECRET="your-github-client-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# OpenAI (optional for development)
OPENAI_API_KEY="your-openai-api-key"
```

### 4. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Seed with sample data
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 🛠️ Development Workflow

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server
npm run lint            # Run ESLint
npm run type-check      # Run TypeScript type checking

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema changes
npm run db:studio       # Open Prisma Studio
npm run db:migrate      # Create and apply migrations
npm run db:reset        # Reset database
npm run db:seed         # Seed with sample data
```

### Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (dashboard)/       # Protected dashboard routes
│   ├── api/               # API routes
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   ├── ui/               # shadcn/ui components
│   ├── features/         # Feature-specific components
│   └── providers/        # React providers
├── lib/                  # Utility libraries
├── server/               # tRPC server
│   ├── api/              # API procedures
│   └── trpc.ts           # tRPC configuration
├── stores/               # State management (Zustand)
└── types/                # TypeScript type definitions
```

### Key Technologies

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **Backend**: tRPC, Prisma ORM, PostgreSQL
- **Authentication**: NextAuth.js
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod
- **Notifications**: Sonner

## 🎯 ADHD-Friendly Development

### Design Principles

1. **Minimal Distractions**: Clean, focused interfaces
2. **Clear Visual Hierarchy**: Easy-to-scan layouts
3. **Consistent Patterns**: Predictable interactions
4. **Progress Visualization**: Clear feedback on achievements
5. **Flexible Workflows**: Adapt to individual preferences

### Component Guidelines

- Use semantic HTML and ARIA labels
- Provide clear visual feedback
- Keep interfaces simple and uncluttered
- Use consistent spacing and typography
- Implement keyboard navigation
- Add loading states and error handling

## 🧪 Testing

### Manual Testing Checklist

- [ ] Focus timer starts, pauses, and stops correctly
- [ ] Session completion triggers notifications
- [ ] Progress cards display accurate data
- [ ] Responsive design works on mobile
- [ ] Keyboard navigation is functional
- [ ] Error states are handled gracefully

### Automated Testing (Future)

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Environment Variables for Production

```env
DATABASE_URL="your-production-database-url"
NEXTAUTH_SECRET="your-production-secret"
NEXTAUTH_URL="https://your-domain.com"
GITHUB_ID="your-github-client-id"
GITHUB_SECRET="your-github-client-secret"
OPENAI_API_KEY="your-openai-api-key"
```

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error**
```bash
# Check if PostgreSQL is running
# Verify DATABASE_URL in .env.local
# Run: npm run db:push
```

**TypeScript Errors**
```bash
# Run type checking
npm run type-check

# Regenerate Prisma client
npm run db:generate
```

**Build Errors**
```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

### Getting Help

1. Check the [documentation](/docs)
2. Review existing issues
3. Create a new issue with:
   - Error message
   - Steps to reproduce
   - Environment details

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [tRPC Documentation](https://trpc.io/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)

---

**Happy coding! 🚀**
