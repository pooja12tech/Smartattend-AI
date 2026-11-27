import matplotlib.pyplot as plt
import numpy as np

# Set figure aesthetics
plt.style.use('seaborn-v0_8-whitegrid' if 'seaborn-v0_8-whitegrid' in plt.style.available else 'default')
fig, ax = plt.subplots(figsize=(10, 5.2), dpi=300)
fig.patch.set_facecolor('#FFFFFF')
ax.set_facecolor('#FAFAFA')

# Feature names and empirical Gini importance scores
features = [
    'Current Streak Length ($x_5$)',
    'First Lecture Miss Rate ($x_4$)',
    'Monday/Friday Skip Rate ($x_3$)',
    '14-Day Momentum Drift ($x_2$)',
    'Current Attendance % ($x_1$)'
]
importance = np.array([0.051, 0.108, 0.164, 0.292, 0.385])

# Professional academic gradient colors
colors = ['#93C5FD', '#60A5FA', '#3B82F6', '#2563EB', '#1D4ED8']

# Horizontal Bar Plot
bars = ax.barh(features, importance, color=colors, edgecolor='#1E3A8A', height=0.55, zorder=3)

# Value Labels directly on/beside each bar
for bar, val in zip(bars, importance):
    ax.text(val + 0.007, bar.get_y() + bar.get_height() / 2, 
            f'{val:.3f} ({val * 100:.1f}%)', 
            va='center', fontsize=9.5, fontweight='bold', color='#0F172A')

# Titles and Axis Labels
ax.set_title('Figure 6.2: Relative Gini Feature Importance in Random Forest Attendance Defaulter Classification', 
             fontsize=12, fontweight='bold', color='#0F172A', pad=15)
ax.set_xlabel('Feature Importance Score (Mean Decrease in Gini Impurity)', 
              fontsize=11, fontweight='bold', color='#334155', labelpad=10)

# Axes Limits and Ticks
ax.set_xlim(0, 0.45)
ax.set_xticks([0.0, 0.1, 0.2, 0.3, 0.4])

# Clean grid styling
ax.grid(True, linestyle=':', alpha=0.6, color='#94A3B8', axis='x')
ax.set_axisbelow(True)

plt.tight_layout()

# Save high-resolution clean image without any bottom watermark
output_file = 'figure_6_2_feature_importance.png'
plt.savefig(output_file, dpi=300, bbox_inches='tight')
print(f"[SUCCESS] Clean figure successfully saved to: {output_file}")
plt.show()
