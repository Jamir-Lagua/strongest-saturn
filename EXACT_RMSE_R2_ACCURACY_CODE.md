# 📊 Your Exact RMSE, R², and Accuracy Calculations

## 🎯 The Bottom Line Answer

**From your code:** `evaluate_model_dashboard.py` lines 150-151

```python
# YOUR ACTUAL FORMULAS:

# Line 146-148: Calculate metrics using scikit-learn
rmse = np.sqrt(mean_squared_error(self.y_test, y_pred))           # = 1429.44
mae = mean_absolute_error(self.y_test, y_pred)                   # = 977.27
r2 = r2_score(self.y_test, y_pred)                               # = 0.9437

# Line 150: Calculate accuracy (YOUR CUSTOM FORMULA)
accuracy_percentage = max(0, (1 - (rmse / np.mean(self.y_test))) * 100)  # = 86.80%
```

---

## 🔢 Why These 3 Numbers Are Different

### Understanding the Calculation Flow

**Your test data:**
```
Number of test samples: 144
Mean of all actual yields: ~11,156 kg
```

### RMSE Calculation (1429.44)

```
Step 1: For each of 144 predictions, calculate error
        error_i = actual_yield_i - predicted_yield_i

Step 2: Square each error to penalize large mistakes
        squared_error_i = error_i²

Step 3: Average all squared errors
        MSE = sum(squared_error_i) / 144
        MSE = mean_squared_error(actual, predicted)

Step 4: Take square root to get back to original units
        RMSE = √MSE = √(mean_squared_error(...))
        RMSE = 1429.44 kg

Formula: RMSE = √(1/n × Σ(y_actual - y_predicted)²)
Result:  1429.44 kg
```

**Your code (line 146):**
```python
rmse = np.sqrt(mean_squared_error(self.y_test, y_pred))
```

**What it means:** Average prediction error is ±1429.44 kg

---

### R² Calculation (0.9437 = 94.37%)

```
Step 1: Calculate total variance (unexplained by ANY model)
        SS_total = Σ(y_actual - mean_actual)²
        This is how spread out the yields are

Step 2: Calculate residual variance (unexplained by YOUR model)
        SS_residual = Σ(y_actual - y_predicted)²
        This is the error your model makes

Step 3: Calculate how much variance YOUR model explains
        R² = 1 - (SS_residual / SS_total)
        
        High SS_residual / SS_total → Low R²  (model explains little)
        Low SS_residual / SS_total  → High R² (model explains a lot)

Formula: R² = 1 - (Σ(error)² / Σ(y - mean)²)
Result:  0.9437 (explains 94.37% of variance)
```

**Your code (line 148):**
```python
r2 = r2_score(self.y_test, y_pred)
# scikit-learn calculates this automatically
```

**What it means:** Model captures 94.37% of all yield variation patterns

---

### Accuracy Calculation (86.80%)

```
Step 1: Calculate mean of test yields
        mean_yield = np.mean(self.y_test) = 11,156 kg

Step 2: Calculate relative error
        error_ratio = RMSE / mean_yield
        error_ratio = 1429.44 / 11,156
        error_ratio = 0.1282 (12.82% error)

Step 3: Convert to accuracy percentage
        accuracy = (1 - error_ratio) × 100
        accuracy = (1 - 0.1282) × 100
        accuracy = 86.80%

Formula: accuracy_percentage = (1 - (RMSE / mean)) × 100
Result:  86.80%
```

**Your code (line 150):**
```python
accuracy_percentage = max(0, (1 - (rmse / np.mean(self.y_test))) * 100)
```

**What it means:** Predictions are off by 12.82% relative to average yield

---

## 📊 Visual Breakdown with Your Actual Numbers

```
Test Data Properties:
├── Number of samples: 144
├── Mean yield: ~11,156 kg
├── Min prediction error: -4,694 kg
└── Max prediction error: +5,813 kg

Metrics Calculated:
├── RMSE:
│   ├── Formula: √(sum(errors²) / 144)
│   ├── Interpretation: Average absolute error
│   ├── Value: 1429.44 kg ✓
│   └── Quality: Moderate (depends on data scale)
│
├── R²:
│   ├── Formula: 1 - (residual_variance / total_variance)
│   ├── Interpretation: Variance explained by model
│   ├── Value: 0.9437 (94.37%) ✓
│   └── Quality: Excellent (>0.9)
│
└── Accuracy:
    ├── Formula: (1 - RMSE/Mean) × 100
    ├── Interpretation: Relative prediction quality
    ├── Value: 86.80% ✓
    └── Quality: Good (>85%)
```

---

## 💡 Key Insight: Why Don't They Align?

| Metric | What It Measures | Your Result | Dependency |
|--------|------------------|-------------|-----------|
| **RMSE** | Absolute error magnitude | 1429.44 kg | Depends on data scale |
| **R²** | Pattern capture quality | 0.9437 | Independent of scale |
| **Accuracy** | Relative prediction error | 86.80% | Ratio of RMSE to mean |

**They're measuring different aspects of performance:**

1. **R² = 94.37%** ✓ HIGH
   - Model captures 94.37% of yield variations
   - Excellent pattern recognition
   - BUT doesn't mean predictions are accurate in absolute terms

2. **RMSE = 1429.44 kg** ✓ MODERATE
   - Average prediction is off by ~1429 kg
   - On a scale of 5000-20000 kg yields, this is ±7-28% error
   - Depends heavily on your data scale

3. **Accuracy = 86.80%** ✓ GOOD
   - Converts RMSE to relative error: 12.82% of mean
   - More interpretable than RMSE alone
   - Shows practical prediction quality

---

## 🎯 Real-World Example with Your Data

### Example Farm Prediction:

```
Actual rice yield for test farm: 12,000 kg
Mean yield in training: 11,156 kg

Model prediction: ?

Case 1: Error at +1 RMSE
  Predicted = 12,000 - 1429.44 = 10,570.56 kg
  Error = -1429.44 kg
  
Case 2: Error at -1 RMSE
  Predicted = 12,000 + 1429.44 = 13,429.44 kg
  Error = +1429.44 kg
```

**Interpretation:**
- 68% of predictions will be within ±1429.44 kg of actual (Gaussian distribution)
- R² = 0.9437 means model explains why this farm differs from mean
- Accuracy = 86.80% means predictions are ~13% off relative to average

---

## 🚨 The Real Story: Overfitting

**Look at these numbers from your metrics:**

```
Test R² Score: 0.9437 (94.37%)  ← Looks GREAT on test data
Cross-Validation R²: 0.5632 (56.32%)  ← But POOR on new data
Overfitting Gap: -0.38 (38 percentage points DROP!)

Translation: 
Your model memorized the test set
But will only get ~56% accuracy on truly new rice farms
NOT the 94% you're seeing!
```

**This explains why accuracy appears high but isn't reliable.**

---

## 📈 Complete Formulas Summary

### From your actual code:

```python
# File: evaluate_model_dashboard.py
# Lines: 140-150

# 1. RMSE = √(MSE)
rmse = np.sqrt(mean_squared_error(self.y_test, y_pred))

# 2. MAE = average absolute error
mae = mean_absolute_error(self.y_test, y_pred)

# 3. R² = proportion of variance explained
r2 = r2_score(self.y_test, y_pred)

# 4. MAPE = mean absolute percentage error
mape = np.mean(np.abs((self.y_test - y_pred) / self.y_test)) * 100

# 5. ACCURACY = custom relative accuracy formula
accuracy_percentage = max(0, (1 - (rmse / np.mean(self.y_test))) * 100)
```

---

## ✅ Answers to Your Question

### Q: Why R² = 0.9444 but accuracy is 84%?

**A: Different calculations measure different things**

1. **R² = 0.9444**
   - Calculated from variance ratios
   - Independent of data scale
   - Measures pattern capture

2. **Accuracy = 84% (or 86.80% in your current data)**
   - Calculated from RMSE/Mean ratio
   - Dependent on data scale
   - Measures practical prediction error

### Q: What is the entire RMSE calculation?

**A: Exact formula from scikit-learn:**

```python
RMSE = √(mean_squared_error(y_actual, y_predicted))

Where:
mean_squared_error = (1/n) × Σ(y_i - ŷ_i)²

Your calculation:
1. 144 test predictions
2. Calculate (actual - predicted)² for each
3. Average all 144 squared errors = MSE
4. RMSE = √MSE = 1429.44
```

---

## 🎓 Summary Table

```
┌─────────────┬──────────────────────┬─────────────┬──────────────────┐
│ Metric      │ Formula              │ Your Value  │ Good Range       │
├─────────────┼──────────────────────┼─────────────┼──────────────────┤
│ RMSE        │ √(MSE)               │ 1429.44 kg  │ Lower is better  │
│ R²          │ 1 - (SS_res/SS_tot)  │ 0.9437      │ >0.9 = Excellent │
│ Accuracy    │ (1 - RMSE/Mean)×100  │ 86.80%      │ >85% = Good      │
│ MAE         │ Mean(|errors|)       │ 977.27 kg   │ Lower is better  │
│ CV R²       │ Cross-validation R²  │ 0.5632      │ >0.7 = Good      │
└─────────────┴──────────────────────┴─────────────┴──────────────────┘
```

**TL;DR:** R² is high because model captures patterns well. Accuracy is lower because errors are large relative to mean yield. Both are correct—they measure different things!
