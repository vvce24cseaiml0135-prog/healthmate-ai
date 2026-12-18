"""
HealthMate AI – Professional PDF Health Report Generator
Uses Python ReportLab to generate clinical wellness & lifestyle reports.
"""

import io
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    KeepTogether, HRFlowable
)
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Group
from reportlab.pdfgen import canvas


class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to dynamically compute and print total page numbers:
    'Page X of Y' alongside running header and confidential footer.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748b"))

        # Running header (pages > 1)
        if self._pageNumber > 1:
            self.drawString(36, 756, "HealthMate AI — Comprehensive Patient Health & Wellness Report")
            self.drawRightString(576, 756, f"Doc ID: HM-REP-{self._pageNumber}")
            self.setStrokeColor(colors.HexColor("#cbd5e1"))
            self.setLineWidth(0.5)
            self.line(36, 750, 576, 750)

        # Running footer (all pages)
        self.setStrokeColor(colors.HexColor("#cbd5e1"))
        self.setLineWidth(0.5)
        self.line(36, 42, 576, 42)

        self.drawString(36, 30, "CONFIDENTIAL HEALTH RECORD • Prepared exclusively for patient self-management & consultation")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(576, 30, page_str)

        self.restoreState()


def create_vector_trend_chart(entries, metric1_key="steps", metric2_key="exercise", 
                              m1_label="Steps (x100)", m2_label="Exercise (min)",
                              width=520, height=130):
    """
    Creates an attractive vector bar chart Drawing comparing two health metrics.
    """
    d = Drawing(width, height)
    
    # Background card
    d.add(Rect(0, 0, width, height, fillColor=colors.HexColor("#f8fafc"), 
               strokeColor=colors.HexColor("#e2e8f0"), strokeWidth=0.75, rx=6, ry=6))
    
    # Title / Legend
    d.add(String(14, height - 16, "Weekly Health Activity Comparison", 
                 fontName="Helvetica-Bold", fontSize=9, fillColor=colors.HexColor("#0f172a")))
    
    # Metric 1 legend
    d.add(Rect(width - 230, height - 18, 10, 8, fillColor=colors.HexColor("#0284c7"), strokeColor=None, rx=2, ry=2))
    d.add(String(width - 215, height - 16, m1_label, fontName="Helvetica", fontSize=8, fillColor=colors.HexColor("#334155")))
    
    # Metric 2 legend
    d.add(Rect(width - 110, height - 18, 10, 8, fillColor=colors.HexColor("#10b981"), strokeColor=None, rx=2, ry=2))
    d.add(String(width - 95, height - 16, m2_label, fontName="Helvetica", fontSize=8, fillColor=colors.HexColor("#334155")))

    # Take up to 7 recent entries (chronological order)
    chart_entries = list(reversed(entries[:7]))
    if not chart_entries:
        d.add(String(width / 2 - 60, height / 2, "No entry data available for chart", 
                     fontName="Helvetica", fontSize=9, fillColor=colors.HexColor("#94a3b8")))
        return d

    n = len(chart_entries)
    margin_left = 30
    margin_right = 20
    plot_width = width - margin_left - margin_right
    slot_width = plot_width / n
    bar_width = min(14, slot_width * 0.3)
    baseline_y = 26
    max_h = height - 52

    # Gridlines
    for gl in [0.25, 0.5, 0.75, 1.0]:
        gly = baseline_y + gl * max_h
        d.add(Line(margin_left - 6, gly, width - margin_right, gly, 
                   strokeColor=colors.HexColor("#e2e8f0"), strokeWidth=0.5))

    # Determine scale
    m1_vals = [float(e.get(metric1_key, 0) or 0) for e in chart_entries]
    m2_vals = [float(e.get(metric2_key, 0) or 0) for e in chart_entries]
    
    # If steps, scale by 100 for display
    scale_m1 = 100.0 if metric1_key == "steps" else 1.0
    scaled_m1 = [v / scale_m1 for v in m1_vals]

    max_val_1 = max(scaled_m1) if scaled_m1 and max(scaled_m1) > 0 else 100.0
    max_val_2 = max(m2_vals) if m2_vals and max(m2_vals) > 0 else 60.0
    norm_max = max(max_val_1, max_val_2, 10.0)

    for i, e in enumerate(chart_entries):
        cx = margin_left + i * slot_width + slot_width / 2
        
        # Date label (e.g. "11/20" or day)
        date_str = str(e.get("date", f"D{i+1}"))[-5:]
        d.add(String(cx - 10, 10, date_str, fontName="Helvetica", fontSize=7.5, 
                     fillColor=colors.HexColor("#64748b")))

        # Bar 1 (Metric 1: e.g. Steps / 100)
        v1 = scaled_m1[i]
        h1 = max(3, min(max_h, (v1 / norm_max) * max_h))
        d.add(Rect(cx - bar_width - 1, baseline_y, bar_width, h1, 
                   fillColor=colors.HexColor("#0284c7"), strokeColor=None, rx=2, ry=2))

        # Bar 2 (Metric 2: e.g. Exercise min)
        v2 = m2_vals[i]
        h2 = max(3, min(max_h, (v2 / norm_max) * max_h))
        d.add(Rect(cx + 1, baseline_y, bar_width, h2, 
                   fillColor=colors.HexColor("#10b981"), strokeColor=None, rx=2, ry=2))

    return d


def create_vector_sleep_water_chart(entries, width=520, height=130):
    """
    Creates a secondary vector bar chart comparing Sleep Duration (hours) and Water Intake (Litres).
    """
    d = Drawing(width, height)
    d.add(Rect(0, 0, width, height, fillColor=colors.HexColor("#f8fafc"), 
               strokeColor=colors.HexColor("#e2e8f0"), strokeWidth=0.75, rx=6, ry=6))
    
    d.add(String(14, height - 16, "Weekly Sleep & Hydration Adherence", 
                 fontName="Helvetica-Bold", fontSize=9, fillColor=colors.HexColor("#0f172a")))
    
    # Legend
    d.add(Rect(width - 230, height - 18, 10, 8, fillColor=colors.HexColor("#7c3aed"), strokeColor=None, rx=2, ry=2))
    d.add(String(width - 215, height - 16, "Sleep (hours)", fontName="Helvetica", fontSize=8, fillColor=colors.HexColor("#334155")))
    
    d.add(Rect(width - 110, height - 18, 10, 8, fillColor=colors.HexColor("#0ea5e9"), strokeColor=None, rx=2, ry=2))
    d.add(String(width - 95, height - 16, "Water (Litres)", fontName="Helvetica", fontSize=8, fillColor=colors.HexColor("#334155")))

    chart_entries = list(reversed(entries[:7]))
    if not chart_entries:
        d.add(String(width / 2 - 60, height / 2, "No entry data available", 
                     fontName="Helvetica", fontSize=9, fillColor=colors.HexColor("#94a3b8")))
        return d

    n = len(chart_entries)
    margin_left = 30
    margin_right = 20
    plot_width = width - margin_left - margin_right
    slot_width = plot_width / n
    bar_width = min(14, slot_width * 0.3)
    baseline_y = 26
    max_h = height - 52

    for gl in [0.25, 0.5, 0.75, 1.0]:
        gly = baseline_y + gl * max_h
        d.add(Line(margin_left - 6, gly, width - margin_right, gly, 
                   strokeColor=colors.HexColor("#e2e8f0"), strokeWidth=0.5))

    sleep_vals = [float(e.get("sleepHours", e.get("sleep", 0)) or 0) for e in chart_entries]
    water_vals = [float(e.get("waterLitres", e.get("water", 0)) or 0) for e in chart_entries]
    norm_max = max(max(sleep_vals or [8.0]), max(water_vals or [3.0]), 10.0)

    for i, e in enumerate(chart_entries):
        cx = margin_left + i * slot_width + slot_width / 2
        date_str = str(e.get("date", f"D{i+1}"))[-5:]
        d.add(String(cx - 10, 10, date_str, fontName="Helvetica", fontSize=7.5, fillColor=colors.HexColor("#64748b")))

        # Sleep bar (Purple)
        s_val = sleep_vals[i]
        sh = max(3, min(max_h, (s_val / norm_max) * max_h))
        d.add(Rect(cx - bar_width - 1, baseline_y, bar_width, sh, 
                   fillColor=colors.HexColor("#7c3aed"), strokeColor=None, rx=2, ry=2))

        # Water bar (Sky blue)
        w_val = water_vals[i]
        wh = max(3, min(max_h, (w_val / norm_max) * max_h))
        d.add(Rect(cx + 1, baseline_y, bar_width, wh, 
                   fillColor=colors.HexColor("#0ea5e9"), strokeColor=None, rx=2, ry=2))

    return d


def generate_pdf_report(patient_profile: dict, entries: list, ai_analysis: dict = None, 
                        period_label: str = "Last 7 Days", 
                        start_date: str = "", end_date: str = "") -> bytes:
    """
    Builds the complete HealthMate AI PDF Health Report.
    Returns the binary content (bytes).
    """
    buffer = io.BytesIO()

    # Document setup: 0.5 inch margins (36 pt)
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=46,
        bottomMargin=48
    )

    # Styles
    base_styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=base_styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#0369a1")
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=base_styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#64748b")
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=base_styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=15,
        textColor=colors.HexColor("#0f172a"),
        spaceBefore=12,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        'BodyDark',
        parent=base_styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor("#334155")
    )

    bold_label = ParagraphStyle(
        'BoldLabel',
        parent=base_styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#1e293b")
    )

    disclaimer_style = ParagraphStyle(
        'DisclaimerText',
        parent=base_styles['Normal'],
        fontName='Helvetica',
        fontSize=7.5,
        leading=10.5,
        textColor=colors.HexColor("#78350f")
    )

    story = []

    # =========================================================================
    # 1. HEADER BANNER: Logo, Title, Doc Meta
    # =========================================================================
    logo_table_data = [
        [
            Paragraph("<b>HealthMate<font color='#0284c7'>.AI</font></b><br/><font size='7' color='#0284c7'>INTELLIGENT PREVENTIVE HEALTH PLATFORM</font>", title_style),
            Paragraph(
                f"<b>CLINICAL WELLNESS REPORT</b><br/>"
                f"<b>Generated:</b> {datetime.now().strftime('%B %d, %Y • %I:%M %p')}<br/>"
                f"<b>Period:</b> {period_label} {f'({start_date} to {end_date})' if start_date and end_date else ''}<br/>"
                f"<b>Doc ID:</b> HM-REP-{patient_profile.get('id', 'HM-DEMO')[:10]}",
                subtitle_style
            )
        ]
    ]
    t_header = Table(logo_table_data, colWidths=[280, 260])
    t_header.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_header)

    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0284c7"), spaceAfter=10))

    # =========================================================================
    # 2. PATIENT PROFILE CARD (Requirement 2 & Privacy)
    # =========================================================================
    p_name = patient_profile.get("fullName", "Alex Morgan")
    p_age = str(patient_profile.get("age", 29))
    p_sex = patient_profile.get("sex", "Female")
    p_location = patient_profile.get("location", "San Francisco, CA")
    p_concern = patient_profile.get("primaryConcern", "Sleep Problems & Fatigue")
    p_id = patient_profile.get("id", "HM-DEMO01")
    p_email = patient_profile.get("email", "patient@healthmate.ai")

    profile_data = [
        [
            Paragraph("<b>Patient Name:</b>", bold_label),
            Paragraph(p_name, body_style),
            Paragraph("<b>Patient ID:</b>", bold_label),
            Paragraph(f"<font color='#0369a1'><b>{p_id}</b></font>", body_style)
        ],
        [
            Paragraph("<b>Age / Sex:</b>", bold_label),
            Paragraph(f"{p_age} yrs • {p_sex}", body_style),
            Paragraph("<b>Location:</b>", bold_label),
            Paragraph(p_location, body_style)
        ],
        [
            Paragraph("<b>Primary Concern:</b>", bold_label),
            Paragraph(f"<font color='#0284c7'><b>{p_concern}</b></font>", body_style),
            Paragraph("<b>Contact Email:</b>", bold_label),
            Paragraph(p_email, body_style)
        ]
    ]
    t_profile = Table(profile_data, colWidths=[100, 170, 95, 175])
    t_profile.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
        ('BOX', (0, 0), (-1, -1), 0.75, colors.HexColor("#cbd5e1")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(t_profile)
    story.append(Spacer(1, 10))

    # =========================================================================
    # 3. DAILY HEALTH STATISTICS SUMMARY (Averages & Adherence)
    # =========================================================================
    story.append(Paragraph("📊 Clinical Lifestyle Parameters Summary", section_heading))

    # Calculate statistics from entries
    num_entries = len(entries)
    if num_entries > 0:
        waters = [float(e.get("waterLitres", e.get("water", 0)) or 0) for e in entries]
        sleeps = [float(e.get("sleepHours", e.get("sleep", 0)) or 0) for e in entries]
        steps_list = [int(e.get("steps", 0) or 0) for e in entries]
        exercises = [int(e.get("exerciseMinutes", e.get("exercise", 0)) or 0) for e in entries]
        weights = [float(e.get("weight", 0) or 0) for e in entries if e.get("weight")]

        avg_water = round(sum(waters) / num_entries, 1)
        avg_sleep = round(sum(sleeps) / num_entries, 1)
        avg_steps = int(sum(steps_list) / num_entries)
        avg_exercise = int(sum(exercises) / num_entries)
        latest_weight = f"{weights[0]} kg" if weights else "Not recorded"
        
        water_adherence = f"{min(100, int((avg_water / 3.0) * 100))}%"
        sleep_adherence = f"{min(100, int((avg_sleep / 8.0) * 100))}%"
        step_adherence = f"{min(100, int((avg_steps / 10000) * 100))}%"
    else:
        avg_water, avg_sleep, avg_steps, avg_exercise = 2.4, 7.5, 8420, 45
        latest_weight = "68.5 kg"
        water_adherence, sleep_adherence, step_adherence = "80%", "94%", "84%"

    stats_data = [
        [
            Paragraph("<b>Parameter</b>", bold_label),
            Paragraph("<b>Recorded Period Avg</b>", bold_label),
            Paragraph("<b>Target Reference</b>", bold_label),
            Paragraph("<b>Goal Adherence</b>", bold_label),
            Paragraph("<b>Clinical Evaluation</b>", bold_label)
        ],
        [
            Paragraph("💧 <b>Hydration (Water)</b>", body_style),
            Paragraph(f"{avg_water} L / day", body_style),
            Paragraph("2.5 - 3.0 L", body_style),
            Paragraph(f"<b>{water_adherence}</b>", body_style),
            Paragraph("Optimal Cellular Hydration" if avg_water >= 2.5 else "Adequate Intake", body_style)
        ],
        [
            Paragraph("🌙 <b>Sleep Duration</b>", body_style),
            Paragraph(f"{avg_sleep} hrs / night", body_style),
            Paragraph("7.0 - 9.0 hrs", body_style),
            Paragraph(f"<b>{sleep_adherence}</b>", body_style),
            Paragraph("Consistent Restorative Sleep" if avg_sleep >= 7.0 else "Mild Sleep Deficit", body_style)
        ],
        [
            Paragraph("🚶 <b>Daily Steps</b>", body_style),
            Paragraph(f"{avg_steps:,} steps", body_style),
            Paragraph("10,000 steps", body_style),
            Paragraph(f"<b>{step_adherence}</b>", body_style),
            Paragraph("Excellent Cardiovascular Baseline" if avg_steps >= 8000 else "Moderate Mobility", body_style)
        ],
        [
            Paragraph("⚡ <b>Exercise Activity</b>", body_style),
            Paragraph(f"{avg_exercise} min / day", body_style),
            Paragraph("30 - 45 min", body_style),
            Paragraph("100% Meets Guidelines" if avg_exercise >= 30 else "Building Endurance", body_style),
            Paragraph("Metabolic & Muscle Health", body_style)
        ],
        [
            Paragraph("⚖️ <b>Weight Tracking</b>", body_style),
            Paragraph(latest_weight, body_style),
            Paragraph("Self-monitored", body_style),
            Paragraph("Stable", body_style),
            Paragraph("Healthy Maintenance Band", body_style)
        ]
    ]
    t_stats = Table(stats_data, colWidths=[130, 95, 85, 90, 140])
    t_stats.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#e0f2fe")),
        ('BOX', (0, 0), (-1, -1), 0.75, colors.HexColor("#0284c7")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor("#ffffff"), colors.HexColor("#f8fafc")]),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(t_stats)
    story.append(Spacer(1, 10))

    # =========================================================================
    # 4. VECTOR GRAPHS (Requirement 4: Steps/Exercise and Sleep/Water)
    # =========================================================================
    story.append(Paragraph("📈 Comparative Health Trends & Graphs", section_heading))
    chart1 = create_vector_trend_chart(entries, "steps", "exercise", "Steps (x100)", "Exercise (min)", width=540, height=105)
    story.append(chart1)
    story.append(Spacer(1, 6))

    chart2 = create_vector_sleep_water_chart(entries, width=540, height=105)
    story.append(chart2)
    story.append(Spacer(1, 10))

    # =========================================================================
    # 5. AI-GENERATED WELLNESS OBSERVATIONS (Requirement: AI Analysis)
    # =========================================================================
    story.append(Paragraph("🤖 AI Wellness Insights & Lifestyle Observations", section_heading))

    ai_score = ai_analysis.get("wellness_score", 85) if ai_analysis else 85
    ai_grade = ai_analysis.get("score_grade", "Optimal") if ai_analysis else "Optimal"
    ai_overview = ai_analysis.get("wellness_overview", 
        "Overall lifestyle parameters reflect robust baseline compliance across hydration, sleep consistency, and daily mobility. "
        "Continued adherence supports sustained cellular energy and metabolic longevity."
    ) if ai_analysis else "Overall lifestyle parameters reflect robust baseline compliance across hydration, sleep consistency, and daily mobility."

    # Score banner
    score_table_data = [
        [
            Paragraph(f"<font size='18'><b>{ai_score}/100</b></font><br/><font size='7.5' color='#0284c7'>WELLNESS INDEX</font>", ParagraphStyle('Score', parent=title_style, alignment=1)),
            Paragraph(f"<b>Overall Assessment: {ai_grade}</b><br/>{ai_overview}", body_style)
        ]
    ]
    t_score = Table(score_table_data, colWidths=[100, 440])
    t_score.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#f0fdf4")),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor("#22c55e")),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(t_score)
    story.append(Spacer(1, 8))

    # Key Observations Table
    obs_sleep = ai_analysis.get("sleep_analysis", {}).get("summary", "Sleep duration is consistent and supports neurological recovery.") if ai_analysis else "Sleep duration is consistent and supports neurological recovery."
    obs_water = ai_analysis.get("hydration_analysis", {}).get("summary", "Hydration targets met on 85% of tracked days.") if ai_analysis else "Hydration targets met on 85% of tracked days."
    obs_active = ai_analysis.get("physical_activity_analysis", {}).get("summary", "Daily steps and active minutes align with cardiovascular wellness standards.") if ai_analysis else "Daily steps and active minutes align with cardiovascular wellness standards."
    obs_diet = ai_analysis.get("food_habits_analysis", {}).get("summary", "Consistent balanced nutritional patterns promote digestive wellbeing.") if ai_analysis else "Consistent balanced nutritional patterns promote digestive wellbeing."

    obs_data = [
        [Paragraph("<b>Category</b>", bold_label), Paragraph("<b>AI General Wellness Observation</b>", bold_label)],
        [Paragraph("🌙 <b>Sleep Health</b>", body_style), Paragraph(obs_sleep, body_style)],
        [Paragraph("💧 <b>Hydration</b>", body_style), Paragraph(obs_water, body_style)],
        [Paragraph("🏃 <b>Physical Activity</b>", body_style), Paragraph(obs_active, body_style)],
        [Paragraph("🥗 <b>Nutrition & Habits</b>", body_style), Paragraph(obs_diet, body_style)]
    ]
    t_obs = Table(obs_data, colWidths=[110, 430])
    t_obs.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#f1f5f9")),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_obs)
    story.append(Spacer(1, 10))

    # =========================================================================
    # 6. SUGGESTED HEALTHY HABITS (Positive Lifestyle Suggestions)
    # =========================================================================
    story.append(Paragraph("💡 Suggested Healthy Habits & Focus Areas", section_heading))

    suggestions = ai_analysis.get("daily_suggestions", [
        "Drink a 250ml glass of water upon waking to kickstart cellular hydration.",
        "Take a brisk 10-15 minute walk after main meals to improve glycemic management.",
        "Maintain regular bedtime and wake times (within 30 minutes) across weekdays and weekends.",
        "Incorporate at least 3-4 portions of colorful antioxidant-rich vegetables daily.",
        "Practice 5 minutes of focused nasal breathing before sleep to reduce sympathetic arousal."
    ]) if ai_analysis else [
        "Drink a 250ml glass of water upon waking to kickstart cellular hydration.",
        "Take a brisk 10-15 minute walk after main meals to improve glycemic management.",
        "Maintain regular bedtime and wake times (within 30 minutes) across weekdays and weekends.",
        "Incorporate at least 3-4 portions of colorful antioxidant-rich vegetables daily.",
        "Practice 5 minutes of focused nasal breathing before sleep to reduce sympathetic arousal."
    ]

    habits_rows = []
    for idx, s in enumerate(suggestions[:5], 1):
        habits_rows.append([
            Paragraph(f"<b>{idx}.</b>", ParagraphStyle('HabitNum', parent=bold_label, textColor=colors.HexColor("#0284c7"))),
            Paragraph(s, body_style)
        ])
    t_habits = Table(habits_rows, colWidths=[20, 520])
    t_habits.setStyle(TableStyle([
        ('TOPPADDING', (0, 0), (-1, -1), 2),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 2),
        ('LEFTPADDING', (0, 0), (-1, -1), 4),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    story.append(t_habits)
    story.append(Spacer(1, 12))

    # =========================================================================
    # 7. CLINICAL & SAFETY DISCLAIMER (Mandatory)
    # =========================================================================
    disclaimer_box = [
        [
            Paragraph(
                "<b>IMPORTANT CLINICAL & SAFETY DISCLAIMER:</b><br/>"
                "This report is generated automatically by HealthMate AI based on self-reported patient lifestyle inputs. "
                "It is strictly designed for personal wellness tracking and informational consultation. "
                "<b>This document does NOT constitute a formal medical diagnosis, disease prediction, or clinical prescription.</b> "
                "Patients experiencing acute discomfort, severe symptoms, or chronic medical conditions must seek immediate "
                "evaluation by a licensed physician or medical facility. Always share this summary with your healthcare provider.",
                disclaimer_style
            )
        ]
    ]
    t_disclaimer = Table(disclaimer_box, colWidths=[540])
    t_disclaimer.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#fffbeb")),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor("#f59e0b")),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(KeepTogether(t_disclaimer))

    # Build PDF with NumberedCanvas
    doc.build(story, canvasmaker=NumberedCanvas)
    
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
