# EchoLens AI - Setup Guide

## Quick Start

### 1. Environment Variables

Copy `.env.example` to `.env` and fill in the required values:

```bash
cp .env.example .env
```

### 2. Required Configuration

#### Database (PostgreSQL)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/echolens"
```

#### NextAuth
```env
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
```

#### Redis (for background jobs)
```env
REDIS_URL="redis://localhost:6379"
```

#### Encryption Key (for storing API keys securely)
```env
ENCRYPTION_KEY="generate-with-openssl-rand-base64-32"
```

Generate secure keys:
```bash
# For NEXTAUTH_SECRET
openssl rand -base64 32

# For ENCRYPTION_KEY
openssl rand -base64 32
```

#### Web Search (Tavily) - REQUIRED for OpenAI/Claude/Gemini web search
```env
TAVILY_API_KEY="tvly-your-key-here"
```

Get your free Tavily API key:
1. Visit https://tavily.com
2. Sign up (free tier: 1000 searches/month)
3. Copy your API key

### 3. Install Dependencies

```bash
npm install
```

### 4. Setup Database

```bash
# Run migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate
```

### 5. Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## AI Provider Setup

EchoLens doesn't require you to configure AI providers globally. Users add their own API keys through the dashboard:

1. Sign up / Login to EchoLens
2. Go to Dashboard → Connectors
3. Add API keys for providers you want to use:
   - OpenAI (GPT-4)
   - Anthropic (Claude)
   - Google Gemini
   - Perplexity AI

### Optional: Default API Keys for Testing

If you want to provide default API keys for development/testing:

```env
DEFAULT_OPENAI_API_KEY="sk-..."
DEFAULT_ANTHROPIC_API_KEY="sk-ant-..."
DEFAULT_PERPLEXITY_API_KEY="pplx-..."
DEFAULT_GEMINI_API_KEY="AI..."
```

## Web Search Capabilities

### Perplexity (Native Search)
- ✅ No additional setup needed
- ✅ Built-in web search with citations
- ✅ Best for speed and simplicity

### OpenAI, Anthropic, Gemini (Tavily Search)
- ⚠️ Requires `TAVILY_API_KEY` in environment
- ✅ High-quality search results
- ✅ Citations included
- 💰 Free tier: 1000 searches/month

See [WEB_SEARCH.md](./WEB_SEARCH.md) for detailed documentation.

## Features Checklist

After setup, you can use:
- ✅ **Connectors**: Add AI provider API keys
- ✅ **Projects**: Organize prompts by brand/product
- ✅ **Prompts**: Create and test prompts across multiple AI models
- ✅ **Web Search**: Enable real-time information (requires Tavily for OpenAI/Claude/Gemini)
- ✅ **Sources**: View all citations from AI responses
- ✅ **Competitors**: Track competitor mentions in AI responses
- ✅ **Historical Tracking**: All test results are saved and viewable
- ✅ **Org-based Access**: Team collaboration with organization-scoped data

## Common Issues

### Web Search Not Working?
1. **For Perplexity**: Just works, no additional setup
2. **For OpenAI/Claude/Gemini**:
   - Check `TAVILY_API_KEY` in `.env`
   - Restart dev server after adding the key
   - Check server logs for "Performing web search..." messages

### Citations Not Appearing?
1. Enable "Web Search" checkbox when creating prompts
2. Test with Perplexity first (simplest)
3. Check server logs for citation saving messages
4. View `/dashboard/sources` after running tests

### Database Connection Issues?
```bash
# Check if PostgreSQL is running
pg_isready

# Test connection
psql $DATABASE_URL
```

### Redis Connection Issues?
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG
```

## Production Deployment

### Required Environment Variables
- All the same as development
- Update `NEXTAUTH_URL` to your production URL
- Use strong, unique values for secrets
- Consider managed services for PostgreSQL and Redis

### Security Checklist
- ✅ Strong `NEXTAUTH_SECRET` (32+ characters)
- ✅ Strong `ENCRYPTION_KEY` (32+ characters)
- ✅ HTTPS enabled (for NextAuth)
- ✅ Database password is secure
- ✅ Redis authentication enabled (if exposed)
- ✅ API keys stored encrypted in database
- ✅ Org-based access control enabled

## Getting Help

- 📖 [Web Search Documentation](./WEB_SEARCH.md)
- 💡 Check server logs for detailed error messages
- 🐛 Report issues with log snippets
