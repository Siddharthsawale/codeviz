# 🚀 Deployment Guide - Making CodeViz Live

## 📋 Prerequisites

1. **Supabase Account** (Free tier available)
   - Sign up at https://supabase.com
   - Create a new project

2. **Vercel Account** (Free tier available)
   - Sign up at https://vercel.com
   - Connect your GitHub account

3. **GitHub Repository**
   - Push your code to GitHub

---

## 🗄️ Step 1: Set Up Supabase Database

### 1.1 Create Supabase Project

1. Go to https://supabase.com
2. Click "New Project"
3. Fill in:
   - **Name**: CodeViz
   - **Database Password**: (save this!)
   - **Region**: Choose closest to you
4. Wait for project to be created (~2 minutes)

### 1.2 Run Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the contents of `database/schema.sql`
4. Click **Run** (or press Cmd+Enter)
5. Verify tables were created in **Table Editor**

### 1.3 Get API Keys

1. Go to **Settings** → **API**
2. Copy:
   - **Project URL** (NEXT_PUBLIC_SUPABASE_URL)
   - **anon/public key** (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - **service_role key** (SUPABASE_SERVICE_ROLE_KEY) - Keep secret!

---

## 🌐 Step 2: Deploy to Vercel

### 2.1 Push to GitHub

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Initial commit - CodeViz project"

# Create GitHub repo and push
git remote add origin https://github.com/YOUR_USERNAME/codeviz.git
git branch -M main
git push -u origin main
```

### 2.2 Deploy on Vercel

1. Go to https://vercel.com
2. Click **Add New Project**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)

### 2.3 Add Environment Variables

In Vercel project settings → **Environment Variables**, add:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2.4 Deploy

1. Click **Deploy**
2. Wait for build to complete (~2-3 minutes)
3. Your app will be live at `https://your-project.vercel.app`

---

## 🔧 Step 3: Configure Production Settings

### 3.1 Update CORS Settings (if needed)

In Supabase dashboard → **Settings** → **API**:
- Add your Vercel URL to allowed origins

### 3.2 Update WebSocket Server (Optional)

If you want real-time collaboration:

1. Deploy WebSocket server separately (Railway, Render, etc.)
2. Update `WS_SERVER_URL` environment variable in Vercel
3. Or use Supabase Realtime (more advanced)

---

## ✅ Step 4: Verify Deployment

1. Visit your Vercel URL
2. Test features:
   - Create a project
   - Save code
   - Load project
   - Check database in Supabase dashboard

---

## 🎯 Quick Deploy Commands

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# 3. Test locally
npm run dev

# 4. Build for production
npm run build

# 5. Push to GitHub
git add .
git commit -m "Ready for deployment"
git push

# 6. Deploy on Vercel (via dashboard or CLI)
npx vercel --prod
```

---

## 🔒 Security Notes

1. **Never commit** `.env.local` or `.env` files
2. **Use environment variables** in Vercel dashboard
3. **anon key** is safe for client-side (it's public)
4. **service_role key** is secret - never expose it
5. **Row Level Security** is enabled in Supabase for safety

---

## 🐛 Troubleshooting

### Database Connection Issues
- Check Supabase URL and keys are correct
- Verify RLS policies allow access
- Check Supabase project is active

### Build Errors
- Check Node.js version (should be 18+)
- Verify all dependencies are installed
- Check for TypeScript errors

### Environment Variables Not Working
- Restart Vercel deployment after adding variables
- Variables starting with `NEXT_PUBLIC_` are available client-side
- Other variables are server-side only

---

## 📊 Monitoring

### Vercel Analytics
- View deployment logs in Vercel dashboard
- Check function logs for API routes
- Monitor performance metrics

### Supabase Dashboard
- View database tables
- Check API usage
- Monitor real-time connections
- View logs

---

## 🚀 Your App is Now Live!

Once deployed, your CodeViz will be:
- ✅ Accessible worldwide
- ✅ Database-backed (persistent storage)
- ✅ Production-ready
- ✅ Scalable

**Share your live URL with recruiters!** 🎉

---

## 📝 Next Steps (Optional)

1. **Add Custom Domain**
   - In Vercel: Settings → Domains
   - Add your domain name

2. **Enable Analytics**
   - Vercel Analytics (built-in)
   - Google Analytics (optional)

3. **Set Up Monitoring**
   - Sentry for error tracking
   - LogRocket for session replay

4. **Add Authentication**
   - Supabase Auth
   - NextAuth.js
   - Clerk

---

**Need help? Check:**
- Vercel Docs: https://vercel.com/docs
- Supabase Docs: https://supabase.com/docs
- Next.js Docs: https://nextjs.org/docs
