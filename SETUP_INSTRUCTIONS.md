# PALAYAN Setup Instructions

## ⚠️ IMPORTANT: First Time Setup

If you downloaded this project from Git or received it from someone else, the virtual environment (`venv` folder) contains **hardcoded paths** from the original machine and **WILL NOT WORK** on your system.

## 🔧 Quick Fix (Run These Commands):

### Option 1: Use Setup Script (Recommended)
```bash
# This automatically deletes old venv and creates a new one
.\setup_palayan.bat
```

### Option 2: Manual Setup
```bash
# 1. Delete old virtual environment
Remove-Item -Recurse -Force venv

# 2. Check Python is installed
python --version
# Should show Python 3.8 or higher

# 3. Create new virtual environment
python -m venv venv

# 4. Activate it
.\venv\Scripts\activate

# 5. Upgrade pip
python -m pip install --upgrade pip

# 6. Install packages
pip install -r requirements.txt

# 7. Deactivate
deactivate
```

## 🚀 Starting the System

After setup, start with:
```bash
.\start_palayan.bat
```

This will:
- Check for venv (create if missing)
- Activate virtual environment
- Verify Python packages
- Start the frontend and API

## 🐛 Common Issues

### "No Python at 'C:\Users\[someuser]\...'"
**Cause:** Virtual environment has old paths from another machine.
**Solution:** Delete `venv` folder and run `setup_palayan.bat`

### "Python not found"
**Cause:** Python not installed or not in PATH.
**Solution:** Install Python from https://python.org (check "Add to PATH")

### "Module not found: sklearn/pandas/etc"
**Cause:** Packages not installed in venv.
**Solution:** 
```bash
.\venv\Scripts\activate
pip install -r requirements.txt
```

## 📋 Requirements

- Python 3.8 or higher
- Node.js 16 or higher
- Windows (for .bat scripts) or Mac/Linux (use equivalent commands)

## 🔒 Important: DO NOT Commit `venv` Folder

The `venv` folder is machine-specific and should never be committed to Git. It's already in `.gitignore`.

Each developer/user should create their own `venv` on their machine.

## ✅ Quick Test

After setup, test if everything works:
```bash
# 1. Check Python in venv
.\venv\Scripts\python.exe --version

# 2. Check packages
.\venv\Scripts\python.exe -c "import pandas, numpy, sklearn; print('All packages OK')"

# 3. Start system
.\start_palayan.bat
```

Visit http://localhost:4321 - you should see the PALAYAN dashboard!
