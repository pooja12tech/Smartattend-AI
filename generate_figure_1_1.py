import matplotlib.pyplot as plt
import matplotlib.patches as patches

# Set high resolution figure
fig, ax = plt.subplots(figsize=(14, 11), dpi=300)
fig.patch.set_facecolor('#F8FAFC')
ax.set_facecolor('#F8FAFC')

# Remove axes ticks
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# Title & Subtitle Header
plt.text(50, 96, "HISTORICAL EVOLUTION OF CLASSROOM ATTENDANCE SYSTEMS", 
         ha='center', va='center', fontsize=18, fontweight='bold', color='#0F172A', fontfamily='sans-serif')
plt.text(50, 93, "From Vulnerable Legacy Ledgers to Multi-Gate Cryptographic & Biometric AI Verification", 
         ha='center', va='center', fontsize=11, color='#64748B', fontfamily='sans-serif', style='italic')

# Helper function to draw cards
def draw_card(ax, x, y, w, h, title, subtitle, points, bg_color, border_color, title_color, badge_text, badge_color):
    # Main Box Shadow (subtle)
    shadow = patches.FancyBboxPatch((x + 0.4, y - 0.4), w, h, boxstyle="round,pad=0.6,rounding_size=1.5",
                                    facecolor='#E2E8F0', edgecolor='none', zorder=1)
    ax.add_patch(shadow)
    
    # Main Box
    box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.6,rounding_size=1.5",
                                facecolor=bg_color, edgecolor=border_color, linewidth=2, zorder=2)
    ax.add_patch(box)
    
    # Badge (Top-right pill)
    badge_w = len(badge_text) * 1.0 + 3.0
    badge = patches.FancyBboxPatch((x + w - badge_w - 1, y + h - 1.8), badge_w, 2.4, boxstyle="round,pad=0.3,rounding_size=0.8",
                                  facecolor=badge_color, edgecolor='none', zorder=3)
    ax.add_patch(badge)
    ax.text(x + w - (badge_w/2) - 1, y + h - 0.6, badge_text, color='white', fontsize=8, fontweight='bold',
            ha='center', va='center', zorder=4)

    # Title & Subtitle
    ax.text(x + 2, y + h - 1.5, title, fontsize=13, fontweight='bold', color=title_color, zorder=3)
    ax.text(x + 2, y + h - 3.2, subtitle, fontsize=9.5, color='#475569', style='italic', zorder=3)
    
    # Divider line
    ax.plot([x + 2, x + w - 2], [y + h - 4.2, y + h - 4.2], color=border_color, linewidth=0.8, alpha=0.5, zorder=3)
    
    # Bullet points
    cur_y = y + h - 6.2
    for pt in points:
        ax.text(x + 2.5, cur_y, "x" if "vulnerable" in pt.lower() or "proxy" in pt.lower() or "bottleneck" in pt.lower() or "consumes" in pt.lower() or "forgery" in pt.lower() else "-", 
                color='#DC2626' if ("x" in pt.lower() or "vulnerable" in pt.lower() or "proxy" in pt.lower() or "bottleneck" in pt.lower() or "consumes" in pt.lower()) else '#2563EB',
                fontsize=11, fontweight='bold', zorder=3)
        ax.text(x + 4.5, cur_y, pt, fontsize=9.2, color='#1E293B', zorder=3)
        cur_y -= 2.2

# --- ERA 1: Manual Roll Calls ---
draw_card(ax, 5, 68, 41, 19, 
          "ERA 1: Manual Roll Calls", "Paper ledgers & vocal roll calls",
          ["Consumes 10-15 minutes of lecture contact time",
           "Rampant verbal proxies in large cohorts",
           "Sign-in sheet signature forgeries during class",
           "Manual clerical transcription; high latency logs"],
          "#FFF5F5", "#FECACA", "#991B1B", "EXTREME PROXY", "#EF4444")

# --- ERA 2: RFID & Smart Cards ---
draw_card(ax, 54, 68, 41, 19, 
          "ERA 2: RFID & Smart Cards", "Passive card readers & magnetic stripe badges",
          ["Rapid electronic attendance logging at doorway",
           "Identity decoupled from physical credential",
           "Widespread 'buddy swiping' (1 student carries 5 cards)",
           "Card loss, wear-and-tear, and badge cloning issues"],
          "#FFFBEB", "#FDE68A", "#92400E", "TOKEN SHARING", "#F59E0B")

# --- ERA 3: Biometric Hardware Terminals ---
draw_card(ax, 5, 42, 41, 19, 
          "ERA 3: Biometric Hardware", "Fingerprint prisms & wall-mounted kiosks",
          ["Zero proxy; biological traits bound to identity",
           "Severe queuing bottleneck (7-10 min doorway lines)",
           "High capital & maintenance costs ($50k+ campus)",
           "Sensor wear & hygiene concerns (contact surface)"],
          "#F5F3FF", "#DDD6FE", "#5B21B6", "HARDWARE BOTTLENECK", "#8B5CF6")

# --- ERA 4: Static QR & Early Mobile Apps ---
draw_card(ax, 54, 42, 41, 19, 
          "ERA 4: Static QR Code Apps", "Projector-displayed static QR codes on screens",
          ["Rapid capture via student smartphone cameras",
           "Instant screenshot forwarding via WhatsApp/Telegram",
           "Off-campus proxy: remote students scan forwarded image",
           "No physical geofence or cryptographic token expiry"],
          "#FFF1F2", "#FECDD3", "#9F1239", "SCREENSHOT SPOOFING", "#F43F5E")

# --- ERA 5: SmartAttend-AI (HERO BOX) ---
hero_x, hero_y, hero_w, hero_h = 10, 6, 80, 28

# Hero shadow
hero_shadow = patches.FancyBboxPatch((hero_x + 0.6, hero_y - 0.6), hero_w, hero_h, 
                                     boxstyle="round,pad=0.8,rounding_size=2.0",
                                     facecolor='#CBD5E1', edgecolor='none', zorder=1)
ax.add_patch(hero_shadow)

# Hero main box (Gradient style emerald/slate)
hero_box = patches.FancyBboxPatch((hero_x, hero_y), hero_w, hero_h, 
                                  boxstyle="round,pad=0.8,rounding_size=2.0",
                                  facecolor='#F0FDF4', edgecolor='#16A34A', linewidth=2.8, zorder=2)
ax.add_patch(hero_box)

# Hero Header Badge
hero_badge = patches.FancyBboxPatch((hero_x + hero_w - 28, hero_y + hero_h - 2.8), 26, 3.2, 
                                    boxstyle="round,pad=0.4,rounding_size=1.0",
                                    facecolor='#15803D', edgecolor='none', zorder=3)
ax.add_patch(hero_badge)
ax.text(hero_x + hero_w - 15, hero_y + hero_h - 1.2, "STATE-OF-THE-ART SOLUTION", 
        color='white', fontsize=9.5, fontweight='bold', ha='center', va='center', zorder=4)

ax.text(hero_x + 3, hero_y + hero_h - 2.0, "ERA 5: SmartAttend-AI (Proposed System)", 
        fontsize=16, fontweight='bold', color='#14532D', zorder=3)
ax.text(hero_x + 3, hero_y + hero_h - 4.2, 
        "Zero-Hardware BYOD PWA  -  5-Gate Anti-Proxy Verification  -  Predictive Retention Intelligence", 
        fontsize=10.5, color='#15803D', fontweight='semibold', zorder=3)

# Inner divider
ax.plot([hero_x + 3, hero_x + hero_w - 3], [hero_y + hero_h - 5.5, hero_y + hero_h - 5.5], 
        color='#86EFAC', linewidth=1.5, zorder=3)

# 5 Pillars in 2 columns inside Hero Box
col1_items = [
    ("[Gate 1] Device Identity Binding", "Enforces browser UUID & DB constraint uq_session_device (1 phone = 1 student)"),
    ("[Gate 2] Dynamic HMAC-SHA256 QR", "20-second rolling cryptographic token rotation; eliminates screenshot forwarding"),
    ("[Gate 3] Haversine Geofencing", "Validates spherical geodesic distance (R <= 60m) from classroom anchor coordinates")
]

col2_items = [
    ("[Gate 4] InsightFace Deep Biometrics", "buffalo_sc 512-d embeddings, cosine similarity (>=0.50), Fernet AES-128 encryption"),
    ("[Gate 5] ACID Decision & Fraud Log", "Atomic attendance commit with real-time security forensics logging"),
    ("[Retention] Random Forest ML Radar", "Predicts defaulters (<75%) weeks in advance + Interactive What-If Bunk Simulator")
]

cur_y = hero_y + hero_h - 8.2
for title, desc in col1_items:
    ax.text(hero_x + 3.5, cur_y, "->", color='#16A34A', fontsize=12, fontweight='bold', zorder=3)
    ax.text(hero_x + 6.0, cur_y, title, color='#0F172A', fontsize=10.5, fontweight='bold', zorder=3)
    ax.text(hero_x + 6.0, cur_y - 2.0, desc, color='#334155', fontsize=8.8, zorder=3)
    cur_y -= 4.2

cur_y = hero_y + hero_h - 8.2
for title, desc in col2_items:
    ax.text(hero_x + 42.5, cur_y, "->", color='#16A34A', fontsize=12, fontweight='bold', zorder=3)
    ax.text(hero_x + 45.0, cur_y, title, color='#0F172A', fontsize=10.5, fontweight='bold', zorder=3)
    ax.text(hero_x + 45.0, cur_y - 2.0, desc, color='#334155', fontsize=8.8, zorder=3)
    cur_y -= 4.2

# Bottom highlight ribbon inside Hero box
ribbon = patches.FancyBboxPatch((hero_x + 3, hero_y + 1.2), hero_w - 6, 2.6, 
                                boxstyle="round,pad=0.2,rounding_size=0.6",
                                facecolor='#DCFCE7', edgecolor='#BBF7D0', linewidth=1, zorder=3)
ax.add_patch(ribbon)
ax.text(hero_x + (hero_w/2), hero_y + 2.5, 
        "RESULT: 1.42s Scan Latency  |  100% Proxy Elimination  |  Zero Hardware Capital Expenditure  |  Privacy-Preserving (Zero Raw Images Stored)", 
        fontsize=8.8, fontweight='bold', color='#166534', ha='center', va='center', zorder=4)

# Connecting Arrows
arrow_kw = dict(arrowstyle="-|>", color="#94A3B8", lw=2, mutation_scale=15)

# Era 1 -> Era 2
ax.annotate("", xy=(54, 77.5), xytext=(46, 77.5), arrowprops=arrow_kw)
# Era 1 -> Era 3
ax.annotate("", xy=(25.5, 61), xytext=(25.5, 68), arrowprops=arrow_kw)
# Era 2 -> Era 4
ax.annotate("", xy=(74.5, 61), xytext=(74.5, 68), arrowprops=arrow_kw)
# Era 3 -> Era 4
ax.annotate("", xy=(54, 51.5), xytext=(46, 51.5), arrowprops=arrow_kw)

# Eras to Hero Box (Double converging arrow)
hero_arrow_kw = dict(arrowstyle="-|>", color="#16A34A", lw=2.5, mutation_scale=20)
ax.annotate("", xy=(30, 34), xytext=(25.5, 42), arrowprops=hero_arrow_kw)
ax.annotate("", xy=(70, 34), xytext=(74.5, 42), arrowprops=hero_arrow_kw)
ax.text(50, 36.5, "PARADIGM CONVERGENCE & RESOLUTION", fontsize=9, fontweight='bold', 
        color='#15803D', ha='center', va='center',
        bbox=dict(boxstyle="round,pad=0.3", fc="#ECFDF5", ec="#A7F3D0", lw=1))

# Caption text at the very bottom
plt.text(50, 1.8, "Figure 1.1: Historical Evolution and Failure Modes of Classroom Attendance Systems Leading to SmartAttend-AI",
         ha='center', va='center', fontsize=10.5, fontweight='bold', color='#334155', fontfamily='serif')

plt.tight_layout()
output_path = "figure_1_1_evolution_timeline.png"
plt.savefig(output_path, dpi=300, bbox_inches='tight')
print(f"High-resolution diagram successfully saved to: {output_path}")
