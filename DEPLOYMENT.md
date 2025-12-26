# Deployment Guide - Railway

This guide will help you deploy your Next.js app with BullMQ worker and Postgres to Railway.

## Prerequisites

- Railway account (sign up at [railway.app](https://railway.app))
- GitHub account (for automatic deployments)
- Your code pushed to a GitHub repository

## Deployment Steps

### 1. Create a New Project on Railway

1. Go to [railway.app](https://railway.app) and sign in
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository

### 2. Add Required Services

You'll need to add 3 services to your Railway project:

#### a) Add PostgreSQL Database
1. Click "+ New" in your project
2. Select "Database" → "PostgreSQL"
3. Railway will automatically provision a Postgres instance
4. The `DATABASE_URL` environment variable will be automatically set

#### b) Add Redis
1. Click "+ New" in your project
2. Select "Database" → "Redis"
3. Railway will automatically provision a Redis instance
4. The `REDIS_URL` environment variable will be automatically set

#### c) Your Next.js App (Web Service)
This should already be created from step 1.

#### d) Add Worker Service
1. In your Railway project, click on your app service
2. Click "Settings" → "Duplicate Service"
3. Rename it to "worker"
4. Go to the worker service settings
5. Under "Start Command", change it to: `node --loader tsx workers/processor.ts`

Alternatively, you can create a separate service from the same GitHub repo:
1. Click "+ New" → "GitHub Repo"
2. Select the same repository
3. Name it "worker"
4. Set custom start command

### 3. Configure Environment Variables

For both **Web** and **Worker** services, add these environment variables:

#### Required Variables:
```bash
# NextAuth (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET=your-generated-secret

# Encryption key for API keys (generate with: openssl rand -base64 32)
ENCRYPTION_KEY=your-generated-encryption-key

# Tavily API for web search (get from https://tavily.com)
TAVILY_API_KEY=tvly-your-api-key
```

#### Auto-Provided by Railway:
- `DATABASE_URL` - Automatically set when you add Postgres
- `REDIS_URL` - Automatically set when you add Redis

#### Web Service Only:
```bash
# Use Railway's public domain (or your custom domain)
NEXTAUTH_URL=https://${{RAILWAY_PUBLIC_DOMAIN}}
```

### 4. Run Database Migrations

After your services are deployed:

1. Go to your **Web service** in Railway
2. Click on the "..." menu → "Open Terminal"
3. Run the following command:
```bash
npx prisma migrate deploy
```

Or you can add this to your build command in `railway.json`:
```bash
npm install && npx prisma generate && npx prisma migrate deploy && npm run build
```

### 5. Deploy

Railway will automatically deploy when you push to your main branch.

For manual deployment:
1. Click "Deploy" in the Railway dashboard
2. Wait for the build to complete

## Service Configuration

### Web Service (Next.js)
- **Start Command**: `npm start`
- **Port**: 3000 (Next.js default)
- **Healthcheck**: `/` (configured in railway.json)

### Worker Service (BullMQ)
- **Start Command**: `node --loader tsx workers/processor.ts`
- **No public port needed** (internal service)

## Cost Estimate

With Railway's current pricing:
- **Postgres** (1GB): ~$5/month
- **Redis** (50MB): ~$1/month
- **Web Service**: ~$5/month (depends on usage)
- **Worker Service**: ~$5/month (depends on usage)

**Total**: ~$15-20/month

**Free Trial**: Railway provides $5 credit per month on the free trial.

## Custom Domain (Optional)

1. In your Web service settings, go to "Settings" → "Domains"
2. Click "Add Domain"
3. Add your custom domain (e.g., `app.yourdomain.com`)
4. Update your DNS records as instructed by Railway
5. Update `NEXTAUTH_URL` environment variable to use your custom domain

## Troubleshooting

### Worker not processing jobs
- Check that `REDIS_URL` is set correctly in worker service
- Check worker logs in Railway dashboard
- Verify both web and worker services are using the same Redis instance

### Database connection errors
- Ensure `DATABASE_URL` is set in both services
- Run `npx prisma generate` in build step
- Run migrations: `npx prisma migrate deploy`

### NextAuth errors
- Verify `NEXTAUTH_URL` matches your Railway public domain
- Ensure `NEXTAUTH_SECRET` is set and the same across deployments

## Monitoring

Railway provides built-in monitoring:
- **Metrics**: View CPU, memory, and network usage
- **Logs**: Real-time logs for debugging
- **Deployments**: Track all deployments and rollback if needed

## Alternative: Separate Worker Deployment

If you prefer to keep worker and web in separate repos or projects:

1. Create a second Railway project for the worker
2. Point it to the same GitHub repo
3. Set environment variables (must include `DATABASE_URL` and `REDIS_URL` from the main project)
4. Use Railway's "Shared Variables" feature to sync environment variables

## Useful Commands

Generate secrets locally:
```bash
# Generate NEXTAUTH_SECRET
openssl rand -base64 32

# Generate ENCRYPTION_KEY
openssl rand -base64 32
```

Connect to Railway Postgres locally:
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and link project
railway login
railway link

# Connect to database
railway run psql $DATABASE_URL
```

## Next Steps

After deployment:
1. Visit your Railway public URL
2. Create an account in your app
3. Add API keys for AI providers (OpenAI, Anthropic, etc.)
4. Create your first project and prompts
5. Monitor worker logs to ensure jobs are processing

## Support

- Railway Docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway
- GitHub Issues: Create an issue in your repo
