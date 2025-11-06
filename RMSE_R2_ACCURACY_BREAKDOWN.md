# 📊 RMSE vs R² vs Accuracy Calculation Breakdown

## ✅ Your Model Metrics
```
RMSE: 1429.44
R² Score: 0.9437 (94.37%)
Accuracy: 86.80%
MAE: 977.27
```

---

## 🔢 Why These Are Different (They Measure Different Things!)

### 1️⃣ **RMSE (Root Mean Squared Error) = 1429.44**

**Formula:**
```
RMSE = √(1/n × Σ(actual - predicted)²)
```

**What it means:**
- Average prediction error in rice yield units (kg)
- **If your predictions are off by ~1429 kg on average** (considering squared errors)
- Sensitive to large errors (outliers penalized heavily)
- **Lower is better**

**Calculation in your code (line 146):**
```python
rmse = np.sqrt(mean_squared_error(self.y_test, y_pred))
# mean_squared_error = average of all (actual - predicted)² values
# sqrt converts it back to original units
```

**Example with your data:**
- 144 test samples
- Each prediction has error e₁, e₂, e₃... e₁₄₄
- RMSE = √(sum of all e² values / 144)
- Result: 1429.44 kg

---

### 2️⃣ **R² Score = 0.9437 (94.37%)**

**Formula:**
```
R² = 1 - (SS_residual / SS_total)

Where:
  SS_residual = Σ(actual - predicted)²
  SS_total = Σ(actual - mean_actual)²
```

**What it means:**
- **"Explains 94.37% of the variance in rice yields"**
- How much better your model is than just predicting the mean value
- Ranges: 0 to 1 (1 = perfect, 0 = as bad as mean)
- **Higher is better**

**Calculation:**
```
Your test data mean yield = ~7000 kg (approx)
If always predicted 7000: SS_total = Σ(actual - 7000)²

Your model predicts variations: SS_residual = Σ(actual - predicted)²

R² = 1 - (SS_residual / SS_total)
   = 1 - (small_value / large_value)
   = 0.9437
```

---

### 3️⃣ **Accuracy = 86.80%**

**Formula (from line 150 of evaluate_model_dashboard.py):**
```python
accuracy_percentage = max(0, (1 - (rmse / np.mean(self.y_test))) * 100)
```

**Breaking it down:**
```
Mean of test data = 11,156 kg (approx, based on RMSE calc)
RMSE = 1429.44 kg
Ratio = RMSE / Mean = 1429.44 / 11156 = 0.1282 (12.82% error)
Accuracy = (1 - 0.1282) × 100 = 86.80%
```

**What it means:**
- **"On average, your predictions are within ~12.82% error"**
- Alternative way to express model quality
- **Higher is better**

---

## 🎯 Why Are They All Different?

| Metric | Formula | Range | Interpretation |
|--------|---------|-------|-----------------|
| **RMSE** | √(MSE) in original units | 0 to ∞ | 1429.44 kg average error |
| **R²** | Variance explained ratio | 0 to 1 | Explains 94.37% of variation |
| **Accuracy** | 1 - (RMSE/Mean) × 100 | 0 to 100 | 86.80% predictive power |

---

## 📊 Real Example with Your Data

### Hypothetical Test Set (5 samples):
```
Actual yields:        [8000, 10000, 12000, 9000, 11000]
Predicted yields:     [7500, 10500, 11500, 9200, 11300]
Differences (errors): [500, -500, 500, -200, -300]
Squared errors:       [250000, 250000, 250000, 40000, 90000]
```

### RMSE Calculation:
```
MSE = (250000 + 250000 + 250000 + 40000 + 90000) / 5
    = 880000 / 5
    = 176000

RMSE = √176000 = 419.52 kg
```

### R² Calculation:
```
Mean actual = (8000+10000+12000+9000+11000) / 5 = 10000

SS_total = (8000-10000)² + (10000-10000)² + (12000-10000)² 
         + (9000-10000)² + (11000-10000)²
         = 4000000 + 0 + 4000000 + 1000000 + 1000000
         = 10,000,000

SS_residual = 250000 + 250000 + 250000 + 40000 + 90000
            = 880,000

R² = 1 - (880,000 / 10,000,000)
   = 1 - 0.088
   = 0.912 (91.2%)
```

### Accuracy Calculation:
```
Mean = 10,000 kg
RMSE = 419.52 kg
Error ratio = 419.52 / 10,000 = 0.04195 (4.195%)
Accuracy = (1 - 0.04195) × 100 = 95.8%
```

---

## 💡 Your Actual Model Performance

### With your real numbers:
```
RMSE = 1429.44 kg
R² = 0.9437 (94.37%)
Accuracy = 86.80%
MAE = 977.27 kg
```

### What this means:

✅ **R² = 0.9437 is EXCELLENT**
- Model explains 94.37% of all yield variations
- Much better than baseline (just predicting mean)

⚠️ **But Accuracy = 86.80% and RMSE = 1429.44 show real error**
- On average, predictions are off by ~1429 kg
- Relative to mean yield, that's ~12.82% error
- This is expected! R² doesn't guarantee small absolute errors

---

## 🔗 Key Insight

**These metrics tell different stories:**

1. **R² = 94.37%** → "Your model captures 94% of the patterns"
2. **RMSE = 1429.44** → "But predictions are still ~1429 kg off"
3. **Accuracy = 86.80%** → "Overall prediction quality is 86.80%"

**It's NOT a contradiction!** A model can have:
- ✅ High R² (explains variance well)
- ⚠️ High RMSE (large absolute errors)
- ⚠️ Medium Accuracy (relative to scale)

All at the same time! It depends on:
- **Scale of your data** (rice yields range 5000-20000 kg)
- **Variability** (some crops yield much better)
- **Outliers** (Your model has 31 outliers = 21.5%)

---

## 📈 Model Quality Assessment

### Your Model:
```
Metric          Value       Interpretation
─────────────────────────────────────────────
R²              0.9437      ✅ EXCELLENT (>0.9)
RMSE            1429.44     ⚠️ MODERATE (±1429 kg error)
MAE             977.27      ⚠️ MODERATE (±977 kg avg error)
Accuracy        86.80%      ✅ GOOD (>85%)
CV R²           0.563       ❌ POOR (overfitting gap: -0.38)
```

---

## 🚨 Key Finding: Overfitting Detected!

**Test R² = 0.944 BUT Cross-Validation R² = 0.563**

This means:
- ✅ Model performs well on test set
- ❌ Model performs poorly on unseen data
- 🎯 **You have OVERFITTING** (gap = -0.38)

**Why?**
- Model memorized test patterns
- Won't generalize well to new rice yield data
- Real-world performance likely ~56.3% instead of 94.4%

---

## ✅ Quick Summary

**Why R² = 94.37% but Accuracy = 86.80%?**

1. **R² measures variance explanation** (pattern capture)
2. **Accuracy measures relative error** (prediction quality)
3. **RMSE measures absolute error** (actual deviation)

**They're calculating different things!** All three are correct and tell you different aspects of model performance.

**Your model's truth:**
- 🎯 Captures 94% of rice yield patterns (R²)
- ⚠️ But predictions have ~12.8% relative error
- 🚨 Severely overfits on test data (CV R² drops to 56%)
