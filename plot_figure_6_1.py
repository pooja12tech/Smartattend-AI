import matplotlib.pyplot as plt
import numpy as np

# Set figure aesthetics for academic thesis report
plt.style.use('seaborn-v0_8-whitegrid' if 'seaborn-v0_8-whitegrid' in plt.style.available else 'default')
fig, ax = plt.subplots(figsize=(10, 6.5), dpi=300)
fig.patch.set_facecolor('#FFFFFF')
ax.set_facecolor('#FAFAFA')

# Empirical Benchmark Data Points from Chapter 6
concurrency = np.array([10, 25, 50, 100, 150, 200])
mean_latency = np.array([369.3, 584.2, 625.9, 742.0, 985.4, 1180.2])
p95_latency  = np.array([512.4, 780.0, 914.8, 1085.0, 1260.0, 1420.0])

# Plot P95 Latency Curve
ax.plot(concurrency, p95_latency, color='#DC2626', linestyle='-', linewidth=2.5, 
        marker='s', markersize=7, label='95th Percentile ($p_{95}$) Latency', zorder=4)

# Plot Mean Latency Curve
ax.plot(concurrency, mean_latency, color='#2563EB', linestyle='-', linewidth=2.5, 
        marker='o', markersize=7, label='Mean Response Time ($T_{mean}$)', zorder=4)

# Shaded Area between Mean and P95
ax.fill_between(concurrency, mean_latency, p95_latency, color='#3B82F6', alpha=0.15, 
                label='Latency Variance Range (Mean to $p_{95}$)', zorder=2)

# NFR SLA Threshold Line (2000 ms)
ax.axhline(y=2000, color='#991B1B', linestyle='--', linewidth=1.8, alpha=0.85, 
           label='NFR-P1 Latency Budget Threshold (2,000 ms)', zorder=3)
ax.text(15, 2040, 'MAXIMUM ACCEPTABLE LATENCY BUDGET (2.0s)', color='#991B1B', 
        fontsize=9, fontweight='bold', alpha=0.9)

# Annotations for Key Empirical Milestones
ax.annotate('Mean: 625.9 ms\n(Nominal Classroom Load)',
            xy=(50, 625.9), xytext=(25, 950),
            arrowprops=dict(facecolor='#1E40AF', edgecolor='none', shrink=0.08, width=1.2, headwidth=6),
            bbox=dict(boxstyle='round,pad=0.4', facecolor='#EFF6FF', edgecolor='#93C5FD', lw=1.2),
            fontsize=8.5, fontweight='bold', color='#1E3A8A', ha='center')

ax.annotate('Peak p95: 1,420 ms\n(200 Concurrent Reqs)',
            xy=(200, 1420), xytext=(165, 1680),
            arrowprops=dict(facecolor='#991B1B', edgecolor='none', shrink=0.08, width=1.2, headwidth=6),
            bbox=dict(boxstyle='round,pad=0.4', facecolor='#FEF2F2', edgecolor='#FCA5A5', lw=1.2),
            fontsize=8.5, fontweight='bold', color='#7F1D1D', ha='center')

# Labels and Title
ax.set_title('Figure 6.1: Concurrent Attendance Submission Latency Scaling Curve', 
             fontsize=13, fontweight='bold', color='#0F172A', pad=18)
ax.set_xlabel('Concurrent Submission Load (Requests / Minute)', fontsize=11, fontweight='bold', color='#334155', labelpad=10)
ax.set_ylabel('End-to-End System Response Time (Milliseconds)', fontsize=11, fontweight='bold', color='#334155', labelpad=10)

# Axes Limits & Ticks
ax.set_xlim(0, 215)
ax.set_ylim(0, 2200)
ax.set_xticks([10, 25, 50, 100, 150, 200])
ax.set_yticks(np.arange(0, 2201, 300))

# Grid and Legend
ax.grid(True, linestyle=':', alpha=0.6, color='#94A3B8')
ax.legend(loc='upper left', frameon=True, facecolor='white', edgecolor='#CBD5E1', fontsize=9.2, framealpha=0.95)

# Value Labels over Data Points
for x, y_mean, y_p95 in zip(concurrency, mean_latency, p95_latency):
    ax.text(x, y_mean - 90, f'{y_mean:.0f}ms', ha='center', va='top', fontsize=8, color='#1E40AF', fontweight='bold')
    ax.text(x, y_p95 + 40, f'{y_p95:.0f}ms', ha='center', va='bottom', fontsize=8, color='#991B1B', fontweight='bold')

# Watermark / Sub-caption metadata
fig.text(0.5, 0.015, 'Generated via SmartAttend-AI Empirical Benchmark Suite (FastAPI + Neon PostgreSQL Pooler)',
         ha='center', fontsize=8.5, color='#64748B', style='italic')

plt.tight_layout()
output_file = 'figure_6_1_latency_scaling.png'
plt.savefig(output_file, dpi=300, bbox_inches='tight')
print(f"High-resolution publication plot successfully created: {output_file}")
