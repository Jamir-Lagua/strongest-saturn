"""
Visualize Cross-Validation Results

This script creates visualizations for the time-series cross-validation results.

Usage:
    python visualize_cv_results.py
"""

import json
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from datetime import datetime

def load_cv_results():
    """Load cross-validation results from JSON file"""
    try:
        with open('models/cv_timeseries_results.json', 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        print("Error: Cross-validation results not found.")
        print("Please run 'python cross_validate_timeseries.py' first.")
        exit(1)

def plot_cv_metrics(cv_results):
    """Plot cross-validation metrics across folds"""
    target_cols = list(cv_results['detailed_results'].keys())
    n_folds = len(cv_results['detailed_results'][target_cols[0]]['r2'])
    
    fig, axes = plt.subplots(3, 1, figsize=(14, 10))
    fig.suptitle('Cross-Validation Metrics Across Folds', fontsize=16, fontweight='bold')
    
    x = np.arange(1, n_folds + 1)
    width = 0.12
    
    # Colors for each variable
    colors = {
        'RAINFALL': '#3b82f6',
        'TMEAN': '#f59e0b',
        'TMAX': '#ef4444',
        'TMIN': '#06b6d4',
        'RH': '#8b5cf6',
        'WIND_SPEED': '#64748b'
    }
    
    # Plot RMSE
    ax = axes[0]
    for i, target in enumerate(target_cols):
        rmse_values = cv_results['detailed_results'][target]['rmse']
        offset = (i - len(target_cols)/2) * width
        ax.bar(x + offset, rmse_values, width, label=target, color=colors[target], alpha=0.8)
    
    ax.set_xlabel('Fold', fontsize=12)
    ax.set_ylabel('RMSE', fontsize=12)
    ax.set_title('Root Mean Squared Error (RMSE)', fontsize=13, fontweight='bold')
    ax.set_xticks(x)
    ax.legend(loc='upper right', ncol=3, fontsize=9)
    ax.grid(True, alpha=0.3, linestyle='--')
    
    # Plot MAE
    ax = axes[1]
    for i, target in enumerate(target_cols):
        mae_values = cv_results['detailed_results'][target]['mae']
        offset = (i - len(target_cols)/2) * width
        ax.bar(x + offset, mae_values, width, label=target, color=colors[target], alpha=0.8)
    
    ax.set_xlabel('Fold', fontsize=12)
    ax.set_ylabel('MAE', fontsize=12)
    ax.set_title('Mean Absolute Error (MAE)', fontsize=13, fontweight='bold')
    ax.set_xticks(x)
    ax.legend(loc='upper right', ncol=3, fontsize=9)
    ax.grid(True, alpha=0.3, linestyle='--')
    
    # Plot R²
    ax = axes[2]
    for i, target in enumerate(target_cols):
        r2_values = cv_results['detailed_results'][target]['r2']
        offset = (i - len(target_cols)/2) * width
        ax.bar(x + offset, r2_values, width, label=target, color=colors[target], alpha=0.8)
    
    ax.set_xlabel('Fold', fontsize=12)
    ax.set_ylabel('R² Score', fontsize=12)
    ax.set_title('R² Score (Coefficient of Determination)', fontsize=13, fontweight='bold')
    ax.set_xticks(x)
    ax.legend(loc='lower right', ncol=3, fontsize=9)
    ax.axhline(y=0.7, color='green', linestyle='--', linewidth=1, alpha=0.5, label='Good (0.7)')
    ax.axhline(y=0.5, color='orange', linestyle='--', linewidth=1, alpha=0.5, label='Moderate (0.5)')
    ax.grid(True, alpha=0.3, linestyle='--')
    
    plt.tight_layout()
    plt.savefig('models/cv_metrics_by_fold.png', dpi=300, bbox_inches='tight')
    print("✓ Saved: models/cv_metrics_by_fold.png")
    plt.close()

def plot_summary_statistics(cv_results):
    """Plot summary statistics with error bars"""
    summary = cv_results['summary_statistics']
    target_cols = list(summary.keys())
    
    fig, axes = plt.subplots(1, 3, figsize=(16, 5))
    fig.suptitle('Cross-Validation Summary Statistics (Mean ± Std)', fontsize=16, fontweight='bold')
    
    colors = {
        'RAINFALL': '#3b82f6',
        'TMEAN': '#f59e0b',
        'TMAX': '#ef4444',
        'TMIN': '#06b6d4',
        'RH': '#8b5cf6',
        'WIND_SPEED': '#64748b'
    }
    
    x = np.arange(len(target_cols))
    
    # RMSE
    ax = axes[0]
    rmse_means = [summary[t]['rmse_mean'] for t in target_cols]
    rmse_stds = [summary[t]['rmse_std'] for t in target_cols]
    bars = ax.bar(x, rmse_means, yerr=rmse_stds, capsize=5, 
                  color=[colors[t] for t in target_cols], alpha=0.8)
    ax.set_ylabel('RMSE', fontsize=12)
    ax.set_title('Root Mean Squared Error', fontsize=13, fontweight='bold')
    ax.set_xticks(x)
    ax.set_xticklabels(target_cols, rotation=45, ha='right')
    ax.grid(True, alpha=0.3, linestyle='--', axis='y')
    
    # MAE
    ax = axes[1]
    mae_means = [summary[t]['mae_mean'] for t in target_cols]
    mae_stds = [summary[t]['mae_std'] for t in target_cols]
    bars = ax.bar(x, mae_means, yerr=mae_stds, capsize=5,
                  color=[colors[t] for t in target_cols], alpha=0.8)
    ax.set_ylabel('MAE', fontsize=12)
    ax.set_title('Mean Absolute Error', fontsize=13, fontweight='bold')
    ax.set_xticks(x)
    ax.set_xticklabels(target_cols, rotation=45, ha='right')
    ax.grid(True, alpha=0.3, linestyle='--', axis='y')
    
    # R²
    ax = axes[2]
    r2_means = [summary[t]['r2_mean'] for t in target_cols]
    r2_stds = [summary[t]['r2_std'] for t in target_cols]
    bars = ax.bar(x, r2_means, yerr=r2_stds, capsize=5,
                  color=[colors[t] for t in target_cols], alpha=0.8)
    ax.set_ylabel('R² Score', fontsize=12)
    ax.set_title('R² Score (Higher is Better)', fontsize=13, fontweight='bold')
    ax.set_xticks(x)
    ax.set_xticklabels(target_cols, rotation=45, ha='right')
    ax.axhline(y=0.7, color='green', linestyle='--', linewidth=1, alpha=0.5)
    ax.axhline(y=0.5, color='orange', linestyle='--', linewidth=1, alpha=0.5)
    ax.grid(True, alpha=0.3, linestyle='--', axis='y')
    ax.set_ylim([0, 1])
    
    plt.tight_layout()
    plt.savefig('models/cv_summary_statistics.png', dpi=300, bbox_inches='tight')
    print("✓ Saved: models/cv_summary_statistics.png")
    plt.close()

def plot_stability_assessment(cv_results):
    """Plot model stability assessment"""
    stability = cv_results['stability_assessment']
    target_cols = list(stability.keys())
    
    fig, ax = plt.subplots(figsize=(10, 6))
    fig.suptitle('Model Stability Assessment (Based on R² Variance)', fontsize=16, fontweight='bold')
    
    colors = {
        'RAINFALL': '#3b82f6',
        'TMEAN': '#f59e0b',
        'TMAX': '#ef4444',
        'TMIN': '#06b6d4',
        'RH': '#8b5cf6',
        'WIND_SPEED': '#64748b'
    }
    
    x = np.arange(len(target_cols))
    r2_stds = [stability[t]['r2_std'] for t in target_cols]
    assessments = [stability[t]['assessment'] for t in target_cols]
    
    bars = ax.bar(x, r2_stds, color=[colors[t] for t in target_cols], alpha=0.8)
    
    # Add assessment labels on bars
    for i, (bar, assessment) in enumerate(zip(bars, assessments)):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height + 0.005,
                assessment, ha='center', va='bottom', fontsize=9, fontweight='bold')
    
    ax.set_ylabel('R² Standard Deviation', fontsize=12)
    ax.set_xlabel('Variable', fontsize=12)
    ax.set_title('Lower values indicate more stable predictions across folds', fontsize=11, style='italic')
    ax.set_xticks(x)
    ax.set_xticklabels(target_cols, rotation=45, ha='right')
    
    # Add stability threshold lines
    ax.axhline(y=0.05, color='green', linestyle='--', linewidth=1, alpha=0.5, label='Excellent (<0.05)')
    ax.axhline(y=0.10, color='orange', linestyle='--', linewidth=1, alpha=0.5, label='Good (<0.10)')
    ax.axhline(y=0.15, color='red', linestyle='--', linewidth=1, alpha=0.5, label='Moderate (<0.15)')
    
    ax.legend(loc='upper right')
    ax.grid(True, alpha=0.3, linestyle='--', axis='y')
    
    plt.tight_layout()
    plt.savefig('models/cv_stability_assessment.png', dpi=300, bbox_inches='tight')
    print("✓ Saved: models/cv_stability_assessment.png")
    plt.close()

def create_summary_report(cv_results):
    """Create a text summary report"""
    report = []
    report.append("="*60)
    report.append("TIME-SERIES CROSS-VALIDATION SUMMARY REPORT")
    report.append("="*60)
    report.append(f"\nGenerated: {cv_results['timestamp']}")
    report.append(f"CV Type: {cv_results['cv_type']}")
    report.append("\n" + "="*60)
    report.append("SUMMARY STATISTICS")
    report.append("="*60)
    
    summary = cv_results['summary_statistics']
    
    report.append(f"\n{'Variable':<12} {'RMSE (Mean±Std)':<20} {'MAE (Mean±Std)':<20} {'R² (Mean±Std)':<20}")
    report.append("-"*72)
    
    for target in summary.keys():
        rmse_str = f"{summary[target]['rmse_mean']:.3f}±{summary[target]['rmse_std']:.3f}"
        mae_str = f"{summary[target]['mae_mean']:.3f}±{summary[target]['mae_std']:.3f}"
        r2_str = f"{summary[target]['r2_mean']:.3f}±{summary[target]['r2_std']:.3f}"
        report.append(f"{target:<12} {rmse_str:<20} {mae_str:<20} {r2_str:<20}")
    
    report.append("\n" + "="*60)
    report.append("STABILITY ASSESSMENT")
    report.append("="*60)
    
    stability = cv_results['stability_assessment']
    
    report.append(f"\n{'Variable':<12} {'R² Std Dev':<15} {'Assessment':<20}")
    report.append("-"*47)
    
    for target in stability.keys():
        r2_std = f"{stability[target]['r2_std']:.3f}"
        assessment = stability[target]['assessment']
        report.append(f"{target:<12} {r2_std:<15} {assessment:<20}")
    
    report.append("\n" + "="*60)
    report.append("INTERPRETATION")
    report.append("="*60)
    report.append("\n• R² Score: Higher is better (>0.7 is good, >0.8 is excellent)")
    report.append("• RMSE/MAE: Lower is better (measures prediction error)")
    report.append("• Stability: Lower R² Std indicates consistent performance")
    report.append("\n" + "="*60)
    
    # Save report
    with open('models/cv_summary_report.txt', 'w') as f:
        f.write('\n'.join(report))
    
    print("✓ Saved: models/cv_summary_report.txt")
    
    # Print to console
    print('\n'.join(report))

def main():
    print("\n" + "="*60)
    print("VISUALIZING CROSS-VALIDATION RESULTS")
    print("="*60 + "\n")
    
    # Load results
    cv_results = load_cv_results()
    
    # Create visualizations
    print("Creating visualizations...")
    plot_cv_metrics(cv_results)
    plot_summary_statistics(cv_results)
    plot_stability_assessment(cv_results)
    
    # Create summary report
    print("\nGenerating summary report...")
    create_summary_report(cv_results)
    
    print("\n" + "="*60)
    print("VISUALIZATION COMPLETE")
    print("="*60)
    print("\nGenerated files:")
    print("  • models/cv_metrics_by_fold.png")
    print("  • models/cv_summary_statistics.png")
    print("  • models/cv_stability_assessment.png")
    print("  • models/cv_summary_report.txt")
    print("\n" + "="*60 + "\n")

if __name__ == '__main__':
    main()
