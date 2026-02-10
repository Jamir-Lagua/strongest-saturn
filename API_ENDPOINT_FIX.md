# API Training Endpoint Fix

## Problem
The training page shows "Error: Training endpoint not found" when trying to train the time-series model.

## Root Cause
The frontend was calling `/api/train-timeseries` (relative path), but:
1. Astro dev server has no API proxy configured
2. Flask API runs on a separate server (localhost:5000)
3. The call needs to be made directly to `http://localhost:5000/api/train-timeseries`

## Solution Applied

### 1. Fixed Frontend API Calls
Updated `src/scripts/training.ts` to use absolute URLs:
- Changed: `fetch('/api/train-timeseries', ...)`
- To: `fetch('http://localhost:5000/api/train-timeseries', ...)`

Also fixed:
- `/api/generate-predictions` → `http://localhost:5000/api/generate-predictions`

### 2. Enhanced API Server
Updated `api/app.py` to show available endpoints on startup:
```
🌾 PALAYAN ML API Server Starting on port 5000
============================================================
📍 Available Endpoints:
   GET  /test
   POST /predict
   GET  /predict/future
   GET  /historical/<year>
   POST /api/train-timeseries
   POST /api/generate-predictions
============================================================
```

### 3. Created Test Script
Added `test_api.bat` to verify API endpoints are working.

## How to Use

### Step 1: Restart API Server
```powershell
# Stop current API (Ctrl+C)
# Then start again:
python api/app.py
```

You should now see the endpoint list on startup.

### Step 2: Test API (Optional)
```powershell
.\test_api.bat
```

### Step 3: Refresh Browser
If the frontend was already open:
1. Hard refresh: `Ctrl + Shift + R`
2. Or restart dev server: `npm run dev`

### Step 4: Train Model
1. Go to `/training` page
2. Select months (12/24/36)
3. Click "Train Time-Series Model"
4. Should now work! ✅

## Verification

The training should now show:
```
• Starting time-series model training for 36 months ahead...
• Loading historical weather data (2012-2022)...
• Creating lagged features (LAG1) and seasonal features...
• Computing 3-month rolling averages for all variables...
• Splitting data: Training (2012-2021) | Test (2022)...
• Training Random Forest models for 6 targets:
  → RAINFALL (n_estimators=100)
  → TMEAN (n_estimators=100)
  ...
✓ Training complete! Models saved to models/ directory
✓ Future predictions generated and saved
✓ Validation results saved
```

## Alternative: Train via Command Line

If the API still has issues, you can train manually:

```powershell
# Train for 36 months
python train_timeseries_model.py 36

# Or use batch script
.\train_timeseries_3years.bat
```

The models will still be saved to `models/` and the frontend will pick them up.

## Why This Happened

When developing with separate frontend (Astro on 4321) and backend (Flask on 5000) servers, API calls need either:
1. **Absolute URLs**: `http://localhost:5000/api/...` (our solution)
2. **Proxy configuration**: Configure Astro to proxy `/api/*` to Flask
3. **Same origin**: Build and serve from same server

We chose option 1 (absolute URLs) because it's:
- Simple and explicit
- No proxy configuration needed
- Clear separation of concerns
- Works in both dev and production (with environment variables)

## Future Improvement

For production, use environment variables:

```typescript
const API_BASE_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:5000';
const response = await fetch(`${API_BASE_URL}/api/train-timeseries`, ...);
```

Then in production:
```bash
PUBLIC_API_URL=https://your-api-domain.com npm run build
```

---

**Fixed**: November 24, 2025  
**Files Modified**: 
- `src/scripts/training.ts`
- `api/app.py`
- Created: `test_api.bat`
