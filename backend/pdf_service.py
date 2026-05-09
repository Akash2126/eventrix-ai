"""
pdf_service.py – PDF report generation using ReportLab.
"""
import io
import json
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, KeepTogether
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT


# ── Color palette ─────────────────────────────────────────────────────────────
GOLD        = colors.HexColor("#C9A84C")
DARK_NAVY   = colors.HexColor("#0D1B2A")
LIGHT_GRAY  = colors.HexColor("#F5F5F5")
MID_GRAY    = colors.HexColor("#888888")
WHITE       = colors.white
ACCENT      = colors.HexColor("#1A3A5C")


def _styles():
    base = getSampleStyleSheet()
    custom = {}

    custom["title"] = ParagraphStyle(
        "title", parent=base["Title"],
        fontSize=26, textColor=WHITE, alignment=TA_CENTER,
        fontName="Helvetica-Bold", spaceAfter=4
    )
    custom["subtitle"] = ParagraphStyle(
        "subtitle", parent=base["Normal"],
        fontSize=11, textColor=GOLD, alignment=TA_CENTER,
        fontName="Helvetica", spaceAfter=2
    )
    custom["section"] = ParagraphStyle(
        "section", parent=base["Heading2"],
        fontSize=13, textColor=ACCENT, fontName="Helvetica-Bold",
        spaceBefore=14, spaceAfter=6, borderPad=4
    )
    custom["body"] = ParagraphStyle(
        "body", parent=base["Normal"],
        fontSize=10, textColor=colors.HexColor("#333333"),
        fontName="Helvetica", leading=15, spaceAfter=4
    )
    custom["bullet"] = ParagraphStyle(
        "bullet", parent=base["Normal"],
        fontSize=10, textColor=colors.HexColor("#333333"),
        fontName="Helvetica", leading=14, leftIndent=14, spaceAfter=3
    )
    custom["caption"] = ParagraphStyle(
        "caption", parent=base["Normal"],
        fontSize=9, textColor=MID_GRAY,
        fontName="Helvetica-Oblique", spaceAfter=2
    )
    return custom


def generate_pdf(plan: dict, plan_meta: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        leftMargin=2*cm, rightMargin=2*cm,
        topMargin=1.5*cm, bottomMargin=2*cm,
        title="Eventrix AI – Event Plan"
    )
    S = _styles()
    story = []

    # ── Header Banner ──────────────────────────────────────────────────────────
    header_data = [[
        Paragraph("✦ EVENTRIX AI", S["title"]),
        Paragraph("Smart Event Planning Report", S["subtitle"]),
    ]]
    header_table = Table([[
        Paragraph("✦ EVENTRIX AI", S["title"]),
    ]], colWidths=[doc.width])
    header_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), DARK_NAVY),
        ("TOPPADDING", (0, 0), (-1, -1), 18),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [DARK_NAVY]),
    ]))
    sub_table = Table([[
        Paragraph("Smart Event Planning Report", S["subtitle"]),
        Paragraph(f"Generated: {datetime.now().strftime('%d %b %Y')}", S["subtitle"]),
    ]], colWidths=[doc.width * 0.6, doc.width * 0.4])
    sub_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), ACCENT),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
    ]))
    story.extend([header_table, sub_table, Spacer(1, 0.4*cm)])

    # ── Event Summary ──────────────────────────────────────────────────────────
    story.append(Paragraph("EVENT OVERVIEW", S["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    title = plan.get("title", plan_meta.get("title", "Your Event"))
    story.append(Paragraph(f"<b>{title}</b>", S["body"]))
    story.append(Paragraph(plan.get("overview", ""), S["body"]))
    story.append(Spacer(1, 0.3*cm))

    # Meta info table
    meta_rows = [
        ["Event Type", plan_meta.get("event_type", "—"), "Guests", str(plan_meta.get("guests", "—"))],
        ["Location", plan_meta.get("location", "—"), "Budget", f"₹{plan_meta.get('budget', 0):,.0f}"],
        ["Food Type", plan_meta.get("food_type", "—"), "Venue", plan_meta.get("venue_type", "—")],
        ["Decoration", plan_meta.get("decoration", "—"), "Accommodation", "Yes" if plan_meta.get("accommodation") else "No"],
    ]
    meta_table = Table(meta_rows, colWidths=[doc.width*0.20, doc.width*0.30, doc.width*0.20, doc.width*0.30])
    meta_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TEXTCOLOR", (0, 0), (0, -1), ACCENT),
        ("TEXTCOLOR", (2, 0), (2, -1), ACCENT),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [LIGHT_GRAY, WHITE]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#DDDDDD")),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 0.4*cm))

    # ── Budget Breakdown ───────────────────────────────────────────────────────
    story.append(Paragraph("BUDGET BREAKDOWN", S["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    budget_data = [["Category", "Amount (₹)", "Share %", "Description"]]
    total = 0
    for item in plan.get("budget_breakdown", []):
        budget_data.append([
            item.get("category", ""),
            f"₹{item.get('amount', 0):,.0f}",
            f"{item.get('percentage', 0):.1f}%",
            item.get("description", ""),
        ])
        total += item.get("amount", 0)
    budget_data.append(["TOTAL", f"₹{total:,.0f}", "100%", "Complete event budget"])

    bt = Table(budget_data, colWidths=[doc.width*0.22, doc.width*0.18, doc.width*0.12, doc.width*0.48])
    bt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), DARK_NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#EAF0F6")),
        ("TEXTCOLOR", (0, -1), (-1, -1), ACCENT),
        ("ROWBACKGROUNDS", (0, 1), (-1, -2), [WHITE, LIGHT_GRAY]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ("ALIGN", (1, 0), (2, -1), "CENTER"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.append(bt)
    story.append(Spacer(1, 0.4*cm))

    # ── Timeline ───────────────────────────────────────────────────────────────
    story.append(Paragraph("EVENT TIMELINE", S["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    tl_data = [["Time / Phase", "Activity", "Details"]]
    for item in plan.get("timeline", []):
        tl_data.append([
            Paragraph(f"<b>{item.get('time', '')}</b>", S["bullet"]),
            Paragraph(item.get("activity", ""), S["bullet"]),
            Paragraph(item.get("details", ""), S["bullet"]),
        ])

    tl = Table(tl_data, colWidths=[doc.width*0.22, doc.width*0.22, doc.width*0.56])
    tl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, LIGHT_GRAY]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(tl)
    story.append(Spacer(1, 0.4*cm))

    # ── Venue Suggestions ──────────────────────────────────────────────────────
    story.append(Paragraph("VENUE SUGGESTIONS", S["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    for v in plan.get("venue_suggestions", []):
        v_data = [
            [Paragraph(f"<b>{v.get('name', '')}</b>", S["body"]),
             Paragraph(f"Type: {v.get('type', '')} | Capacity: {v.get('capacity', '')} | {v.get('price_range', '')}", S["caption"])],
        ]
        vt = Table(v_data, colWidths=[doc.width*0.45, doc.width*0.55])
        vt.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), LIGHT_GRAY),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ]))
        story.append(vt)
        highlights = " • ".join(v.get("highlights", []))
        story.append(Paragraph(f"Highlights: {highlights}", S["bullet"]))
        story.append(Spacer(1, 0.15*cm))

    story.append(Spacer(1, 0.3*cm))

    # ── Food Suggestions ───────────────────────────────────────────────────────
    story.append(Paragraph("FOOD & CATERING MENU", S["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    food_data = [["Course", "Menu Items", "Cost/Person"]]
    for f in plan.get("food_suggestions", []):
        food_data.append([
            f.get("course", ""),
            ", ".join(f.get("items", [])),
            f"₹{f.get('estimated_cost_per_person', 0):,.0f}",
        ])

    ft = Table(food_data, colWidths=[doc.width*0.22, doc.width*0.60, doc.width*0.18])
    ft.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), DARK_NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, LIGHT_GRAY]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ("ALIGN", (2, 0), (2, -1), "CENTER"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.append(ft)
    story.append(Spacer(1, 0.4*cm))

    # ── Expert Tips ────────────────────────────────────────────────────────────
    story.append(Paragraph("EXPERT PLANNING TIPS", S["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    for i, tip in enumerate(plan.get("tips", []), 1):
        story.append(Paragraph(f"<b>{i}.</b> {tip}", S["bullet"]))

    story.append(Spacer(1, 0.5*cm))

    # ── Footer ─────────────────────────────────────────────────────────────────
    footer_table = Table([[
        Paragraph("✦ EVENTRIX AI | Smart Event Planning Platform", S["subtitle"]),
        Paragraph("This plan is AI-generated. Actual costs may vary.", S["caption"]),
    ]], colWidths=[doc.width*0.65, doc.width*0.35])
    footer_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), DARK_NAVY),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
    ]))
    story.append(footer_table)

    doc.build(story)
    return buffer.getvalue()
