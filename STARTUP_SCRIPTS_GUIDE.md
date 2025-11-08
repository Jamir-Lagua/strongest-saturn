# 🔧 PALAYAN Startup Scripts Guide

## The Old Code Problem - SOLVED! ✅

If you're seeing **old code running** even after making changes, it's because:
1. **Astro caches compiled TypeScript** in `.astro/` folder
2. **Browser caches old JavaScript** files
3. **Node.js keeps old modules** in memory

---

## 🚀 Which Script to Use?

### 1. **start_palayan.bat** (Normal Start)
**Use when:** Regular development, code is up to date
**What it does:**
- ✅ Checks Python & Node.js
- ✅ Installs missing dependencies
- ✅ **Clears .astro cache automatically**
- ✅ **Clears dist folder automatically**
- ✅ Starts API + Frontend

**Command:**
```batch
start_palayan.bat
```

### 2. **clean_start.bat** (Nuclear Option) ⚠️
**Use when:** You're SURE you're seeing old code
**What it does:**
- ✅ Kills all running Node/Python processes
- ✅ Deletes `.astro` cache
- ✅ Deletes `dist` build output
- ✅ **Optionally deletes node_modules** (asks you first)
- ✅ Reinstalls packages if needed
- ✅ Starts with 100% fresh code

**Command:**
```batch
clean_start.bat
```

### 3. **setup_palayan.bat** (First Time Only)
**Use when:** Fresh clone from Git, first time setup
**What it does:**
- ✅ Installs ALL dependencies
- ✅ Sets up Astro configuration
- ✅ Prepares project for first run

**Command:**
```batch
setup_palayan.bat
```

---

## 🔥 Still Seeing Old Code? Browser Cache!

Even with clean server, your **browser caches JavaScript files**. Try:

### Option 1: Hard Refresh
- **Chrome/Edge:** `Ctrl + Shift + R` or `Ctrl + F5`
- **Firefox:** `Ctrl + Shift + R`

### Option 2: Clear Browser Cache
1. Press `Ctrl + Shift + Delete`
2. Select "Cached images and files"
3. Click "Clear data"

### Option 3: Incognito Mode (Best for Testing)
- **Chrome/Edge:** `Ctrl + Shift + N`
- **Firefox:** `Ctrl + Shift + P`
- Then go to `http://localhost:4321`

### Option 4: Disable Cache in DevTools
1. Open DevTools (`F12`)
2. Go to **Network** tab
3. Check **"Disable cache"** checkbox
4. Keep DevTools open while developing

---

## 📁 What Gets Cached?

### Astro Cache (`.astro/` folder)
- **Contains:** Compiled TypeScript, content modules
- **Problem:** Old TypeScript code keeps running
- **Solution:** `start_palayan.bat` now deletes this automatically!

### Build Output (`dist/` folder)
- **Contains:** Production build files
- **Problem:** Old builds might be served
- **Solution:** `start_palayan.bat` deletes this too!

### Node Modules (`node_modules/`)
- **Contains:** Installed packages
- **Problem:** Rarely causes issues, but possible
- **Solution:** `clean_start.bat` can delete (optional)

---

## 🎯 Recommended Workflow

### Daily Development:
```batch
# Just use the regular start script
start_palayan.bat
```

### After Major Code Changes (TypeScript files):
```batch
# Use clean start to be safe
clean_start.bat
```

### After Pulling from Git:
```batch
# If dependencies changed
setup_palayan.bat
```

---

## 🛠️ Manual Cache Clearing

If you prefer command line:

```batch
# Clear Astro cache
rmdir /s /q .astro

# Clear build output
rmdir /s /q dist

# Clear node_modules (nuclear option)
rmdir /s /q node_modules
npm install

# Or use the npm script
npm run clean
```

---

## 🐛 Troubleshooting

### "I'm SURE I fixed the bug, but it's still there!"
1. Close ALL browser tabs with localhost:4321
2. Run `clean_start.bat`
3. Wait for "PALAYAN Started" message
4. Open browser in **Incognito mode**
5. Go to `http://localhost:4321`

### "The terminal shows errors on startup"
- Ignore Python template errors from `venv/Lib/site-packages/`
- Those are in dependencies, NOT your code
- Your TypeScript compiles fine!

### "Port 4321 or 5000 already in use"
```batch
# Kill all Node processes
taskkill /f /im node.exe

# Kill all Python processes
taskkill /f /im python.exe

# Then run start_palayan.bat again
```

---

## ✅ What's Fixed Now?

**Before (OLD start_palayan.bat):**
- ❌ Didn't clear `.astro` cache
- ❌ Old TypeScript code kept running
- ❌ No guidance on browser cache

**After (NEW start_palayan.bat):**
- ✅ **Automatically clears `.astro` cache**
- ✅ **Automatically clears `dist` folder**
- ✅ Shows browser cache instructions
- ✅ Fresh code every time!

**Bonus (NEW clean_start.bat):**
- ✅ Nuclear option for stubborn caches
- ✅ Kills running processes
- ✅ Optional node_modules cleaning

---

## 📊 Changes Made to Files

### 1. start_palayan.bat
```batch
# ADDED: Cache clearing before start
[CLEAR] Clearing Astro cache for fresh build...
rmdir /s /q ".astro"
rmdir /s /q "dist"
```

### 2. package.json
```json
"scripts": {
  "clean": "rmdir /s /q .astro dist 2>nul || rm -rf .astro dist"
}
```

### 3. clean_start.bat (NEW FILE)
- Complete cache clearing script
- Kills processes
- Optional node_modules wipe

---

## 🎯 Quick Reference

| Problem | Solution |
|---------|----------|
| Old code running | `clean_start.bat` |
| Normal startup | `start_palayan.bat` |
| First time setup | `setup_palayan.bat` |
| Browser shows old UI | Hard refresh: `Ctrl+Shift+R` |
| Still old code | Incognito mode |
| Port in use | Kill processes: `taskkill /f /im node.exe` |

---

## 💡 Pro Tips

1. **Always check the terminal output** - Look for "Cache cleared" message
2. **Keep DevTools open** with "Disable cache" checked during development
3. **Use Incognito mode** for testing after major changes
4. **The .astro folder is SAFE to delete** - It regenerates automatically
5. **Don't delete node_modules** unless absolutely necessary (takes 2-3 min to reinstall)

---

**Your startup experience is now FIXED!** 🎉

Every time you run `start_palayan.bat`, it clears the Astro cache automatically.
No more old code surprises!
