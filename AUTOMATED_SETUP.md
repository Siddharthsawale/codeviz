# 🤖 Automated Setup - I'll Do It For You!

I've created automated scripts to make setup as easy as possible. Here's what's ready:

## ✅ What's Already Done

1. ✅ **Database schema** - Ready to run
2. ✅ **API routes** - All created
3. ✅ **Project manager** - UI ready
4. ✅ **Environment template** - `.env.example` ready
5. ✅ **Setup scripts** - Automated setup
6. ✅ **Deployment scripts** - One-command deploy

---

## 🚀 Quick Start (3 Steps)

### Step 1: Run Setup Script

```bash
npm run setup
```

This will:
- Install all dependencies
- Create `.env.local` file
- Build the project
- Check for errors

### Step 2: Get Supabase Credentials (5 minutes)

**I can't do this for you** (requires your account), but here's exactly what to do:

1. **Go to**: https://supabase.com
2. **Sign up** (free account)
3. **Create New Project**:
   - Name: `codeviz`
   - Password: (choose a strong password)
   - Region: (choose closest)
4. **Wait 2 minutes** for project to create
5. **Go to**: Settings → API
6. **Copy**:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. **Go to**: SQL Editor → New Query
8. **Copy/paste** contents of `database/schema.sql`
9. **Click Run**

### Step 3: Add Credentials

Edit `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## 🌐 Deploy to Vercel (One Command)

### Option 1: Automated Script

```bash
npm run deploy
```

This will:
- Check git setup
- Verify environment variables
- Deploy to Vercel
- Guide you through the process

### Option 2: Manual Deploy

1. **Push to GitHub**:
```bash
git init
git add .
git commit -m "CodeViz - Production ready"
git remote add origin https://github.com/YOUR_USERNAME/codeviz.git
git push -u origin main
```

2. **Deploy on Vercel**:
   - Go to https://vercel.com
   - Click "Add New Project"
   - Import your GitHub repo
   - Add environment variables:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Click Deploy

---

## 🎯 What Works Right Now (Without Supabase)

The app works **immediately** with localStorage fallback:
- ✅ Save projects (stored locally)
- ✅ Load projects
- ✅ All features work
- ✅ No database needed for testing

**To make it production-ready**, just add Supabase credentials!

---

## 📋 Checklist

- [ ] Run `npm run setup`
- [ ] Create Supabase account (5 min)
- [ ] Run SQL schema in Supabase
- [ ] Add credentials to `.env.local`
- [ ] Test locally: `npm run dev`
- [ ] Push to GitHub
- [ ] Deploy: `npm run deploy` or use Vercel dashboard
- [ ] Add env vars in Vercel dashboard
- [ ] ✅ **LIVE!**

---

## 🆘 If You Get Stuck

**Database Issues?**
- Check Supabase project is active
- Verify SQL schema ran successfully
- Check API keys are correct

**Build Errors?**
- Run `npm install` again
- Check Node.js version (18+)
- Clear `.next` folder: `rm -rf .next`

**Deployment Issues?**
- Make sure GitHub repo exists
- Verify environment variables in Vercel
- Check Vercel build logs

---

## 🎉 You're Almost There!

The hardest part (coding) is done! Now it's just:
1. **5 minutes** to set up Supabase
2. **3 minutes** to deploy

**Your app will be live and impressive!** 🚀
