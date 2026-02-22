# 🚀 Quick Start - Make CodeViz Live in 10 Minutes

## Step 1: Set Up Supabase (5 minutes)

1. **Create Account**: Go to https://supabase.com and sign up (free)

2. **Create Project**:
   - Click "New Project"
   - Name: `codeviz`
   - Set a database password (save it!)
   - Choose region
   - Wait ~2 minutes for setup

3. **Run SQL Schema**:
   - In Supabase dashboard → **SQL Editor**
   - Click **New Query**
   - Copy/paste contents of `database/schema.sql`
   - Click **Run**

4. **Get API Keys**:
   - Go to **Settings** → **API**
   - Copy:
     - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
     - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Step 2: Configure Environment (2 minutes)

1. **Create `.env.local` file**:
```bash
cp .env.example .env.local
```

2. **Edit `.env.local`** with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## Step 3: Test Locally (1 minute)

```bash
npm install
npm run dev
```

Visit http://localhost:3000 and test saving/loading projects!

---

## Step 4: Deploy to Vercel (2 minutes)

1. **Push to GitHub**:
```bash
git init
git add .
git commit -m "Ready for deployment"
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
   - Click **Deploy**

3. **Done!** Your app is live at `https://your-project.vercel.app`

---

## ✅ Verify It Works

1. Visit your live URL
2. Go to `/collab` page
3. Click **Save** button (or press `Cmd+S`)
4. Enter project name and save
5. Click **Save** again → See your saved project
6. Click project to load it

**Your CodeViz is now live with database persistence!** 🎉

---

## 🐛 Troubleshooting

**Database not working?**
- Check Supabase URL and key are correct
- Verify SQL schema was run successfully
- Check Supabase project is active

**Build errors?**
- Make sure all environment variables are set
- Check Node.js version (18+)
- Run `npm install` again

**Projects not saving?**
- Check browser console for errors
- Verify Supabase RLS policies allow inserts
- Check network tab for API calls

---

## 📝 Next Steps

- Add authentication (Supabase Auth)
- Set up custom domain
- Enable analytics
- Add more features!

**Need help?** Check `DEPLOYMENT.md` for detailed instructions.
