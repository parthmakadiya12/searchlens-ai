# SearchLens AI - AI Search Analytics Platform

Track your brand's visibility, positioning, and sentiment across AI-powered search platforms like ChatGPT, Claude, and Perplexity.

## Features

- **Prompt Tracking**: Monitor how AI models respond to questions about your brand
- **Citation Analysis**: Discover which sources AI models trust and reference
- **Competitive Intelligence**: Benchmark your visibility against competitors
- **Analytics Dashboard**: Visualize trends in visibility, positioning, and sentiment
- **Data Export**: Export your analytics data as CSV for further analysis
- **Multi-Model Support**: Track across OpenAI, Anthropic Claude, and Perplexity

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Queue**: BullMQ with Redis
- **Styling**: Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **Auth**: NextAuth.js

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Redis server
- API keys for AI providers (OpenAI, Anthropic, Perplexity)

### Installation

1. **Clone the repository**

   ```bash
   cd searchlens-ai
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:

   - `DATABASE_URL`: Your PostgreSQL connection string
   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
   - `REDIS_URL`: Your Redis connection string
   - `ENCRYPTION_KEY`: Generate with `openssl rand -base64 32`

4. **Set up the database**

   ```bash
   # If the database doesn't exist yet, create it locally (replace name if needed)
   createdb searchlens
   # or (alternative)
   psql -h localhost -p 5432 -d postgres -c "CREATE DATABASE searchlens;"

   # Then push Prisma schema to the database
   npm run db:push
   ```

5. **Start Redis server**

   Choose one of the following methods:

   ```bash
   # Option 1: Using Docker (recommended)
   docker run -d -p 6379:6379 redis:latest

   # Option 2: Using Homebrew (macOS)
   brew services start redis

   # Option 3: Direct Redis command
   redis-server
   ```

6. **Run the development server**

   ```bash
   npm run dev
   ```

7. **Run the background worker** (in a separate terminal)

   ```bash
   npm run worker
   ```

8. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
searchlens-ai/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   ├── dashboard/         # Main dashboard
│   ├── api/               # API routes
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── charts/           # Chart components
│   └── ...
├── lib/                   # Utility libraries
│   ├── ai/               # AI provider integrations
│   ├── analytics/        # Analytics calculations
│   └── ...
├── workers/               # Background job processors
├── prisma/               # Database schema
└── public/               # Static assets
```

## Database Schema

### Core Models

- **User**: User accounts with subscription tiers
- **Project**: Brand/workspace with tracking settings
- **Prompt**: User-defined questions to track
- **PromptRun**: Execution records
- **PromptResult**: AI responses with extracted metrics
- **Citation**: Sources cited in responses
- **Competitor**: Competitor brands to monitor
- **ApiKey**: Encrypted AI provider API keys

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run worker` - Start background job processor
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:studio` - Open Prisma Studio

### Adding shadcn/ui Components

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dialog
```

## Architecture

### AI Integration

Users provide their own API keys for AI providers. Keys are encrypted using AES-256 and stored securely in the database. The system supports:

- **OpenAI** (ChatGPT)
- **Anthropic** (Claude)
- **Perplexity**

### Job Queue

Background jobs are managed using BullMQ:

- Daily scheduled execution of prompts
- Parallel processing across multiple AI models
- Retry logic for failed jobs

### Analytics

Metrics calculated:

- **Visibility**: % of responses mentioning the brand
- **Position**: Average position of brand mention (0-1 scale)
- **Sentiment**: Positive/neutral/negative classification
- **Citation Frequency**: How often brand content is cited

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Background Worker

Deploy the worker separately:

- Railway, Render, or any Node.js hosting
- Run `npm run worker`
- Ensure Redis and PostgreSQL are accessible

## Security

- API keys encrypted at rest with AES-256
- Row-level security (users only see their data)
- Rate limiting on API endpoints
- Input validation with Zod
- Secure session management with NextAuth

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
# Force Railway rebuild - Sat Dec 27 01:29:50 CET 2025
