import docx
from docx.shared import Cm, Pt, Inches
from docx.enum.text import WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

doc = docx.Document()

# Set Section Margins as per guidelines
section = doc.sections[0]
section.left_margin = Cm(3.5)
section.right_margin = Cm(3.0)
section.top_margin = Cm(2.54)
section.bottom_margin = Cm(2.54)

# Available text width = 21.0 - (3.5 + 3.0) = 14.5 cm
tab_position = Cm(14.5)

# Heading: TABLE OF CONTENTS
p_heading = doc.add_paragraph()
r_heading = p_heading.add_run("TABLE OF CONTENTS")
r_heading.font.name = "Times New Roman"
r_heading.font.size = Pt(14)
r_heading.font.bold = True
p_heading.paragraph_format.alignment = docx.enum.text.WD_ALIGN_PARAGRAPH.CENTER
p_heading.paragraph_format.space_after = Pt(18)

# Header Row: Title / Chapter ......... Page No.
p_col_head = doc.add_paragraph()
p_col_head.paragraph_format.tab_stops.add_tab_stop(tab_position, WD_TAB_ALIGNMENT.RIGHT)
p_col_head.paragraph_format.space_after = Pt(8)

r_left = p_col_head.add_run("Title / Chapter")
r_left.font.name = "Times New Roman"
r_left.font.size = Pt(12)
r_left.font.bold = True

r_tab = p_col_head.add_run("\t")

r_right = p_col_head.add_run("Page No.")
r_right.font.name = "Times New Roman"
r_right.font.size = Pt(12)
r_right.font.bold = True

# Divider Line below header
p_div = doc.add_paragraph()
p_div.paragraph_format.space_after = Pt(12)
r_div = p_div.add_run("─" * 68)
r_div.font.name = "Times New Roman"
r_div.font.size = Pt(9)
r_div.font.color.rgb = docx.shared.RGBColor(180, 180, 180)

# Entries Data: (Title, Page, IsBold, IndentLevel)
toc_entries = [
    ("DECLARATION", "ii", True, 0),
    ("ACKNOWLEDGEMENT", "iii", True, 0),
    ("ABSTRACT", "iv", True, 0),
    ("LIST OF TABLES", "v", True, 0),
    ("LIST OF FIGURES", "vi", True, 0),
    ("", "", False, 0),  # Blank separator
    ("CHAPTER 1: INTRODUCTION", "1", True, 0),
    ("1.1 Institutional Background and Context", "1", False, 1),
    ("1.2 Evolution of Attendance Management: A Historical Review", "2", False, 1),
    ("1.3 Problem Statement & Root-Cause Analysis", "3", False, 1),
    ("1.4 Proposed Solution: The SmartAttend-AI Framework", "4", False, 1),
    ("1.5 Research Questions and Project Objectives", "5", False, 1),
    ("1.6 Scope, Boundary Assumptions, and Limitations", "5", False, 1),
    ("", "", False, 0),
    ("CHAPTER 2: LITERATURE SURVEY", "6", True, 0),
    ("2.1 Introduction to the Literature", "6", False, 1),
    ("2.2 Review of RFID, NFC, and Hardware-Centric Modalities", "6", False, 1),
    ("2.3 Review of Biometric and Computer Vision Techniques", "7", False, 1),
    ("2.4 Review of Cryptographic Handshakes, Geofencing, and Anti-Spoofing", "8", False, 1),
    ("2.5 Review of Educational Data Mining (EDM) & Predictive Retention", "9", False, 1),
    ("2.6 Comprehensive Comparative Taxonomy Matrix", "10", False, 1),
    ("2.7 Research Gaps Identified in Existing Literature", "10", False, 1),
    ("", "", False, 0),
    ("CHAPTER 3: REQUIREMENT ANALYSIS AND SRS", "12", True, 0),
    ("3.1 Introduction to Software Requirements Specification", "12", False, 1),
    ("3.2 Overall System Description and Operational Context", "12", False, 1),
    ("3.3 Detailed Functional Requirements (FR)", "14", False, 1),
    ("3.4 Use Case Specifications & Actor Interaction Flows", "15", False, 1),
    ("3.5 External Interface Requirements", "16", False, 1),
    ("3.6 Non-Functional Requirements (NFR)", "17", False, 1),
    ("", "", False, 0),
    ("CHAPTER 4: SYSTEM DESIGN AND ARCHITECTURE", "18", True, 0),
    ("4.1 Architectural Overview and Multi-Tier Topology", "18", False, 1),
    ("4.2 Data Flow Modeling (DFD Level 0 and Level 1)", "18", False, 1),
    ("4.3 Entity-Relationship (ER) Modeling and Data Dictionary", "19", False, 1),
    ("4.4 Verification Workflow Sequence (UML Flow)", "20", False, 1),
    ("", "", False, 0),
    ("CHAPTER 5: METHODOLOGY AND IMPLEMENTATION DETAILS", "21", True, 0),
    ("5.1 Technology Stack and Engineering Ecosystem", "21", False, 1),
    ("5.2 Implementation of the 5-Gate Anti-Proxy Verification Engine", "22", False, 1),
    ("5.3 Educational Data Mining: Random Forest Defaulter Radar", "24", False, 1),
    ("5.4 Prescriptive Student Retention Toolkit: What-If Bunk Simulator", "25", False, 1),
    ("5.5 Gamification & Habit-Formation Engine", "25", False, 1),
    ("5.6 Institutional Governance and Exception Management", "25", False, 1),
    ("", "", False, 0),
    ("CHAPTER 6: EVALUATION, RESULTS, AND PERFORMANCE ANALYSIS", "27", True, 0),
    ("6.1 Experimental Setup and Evaluation Methodology", "27", False, 1),
    ("6.2 System Latency and Throughput Benchmarks", "28", False, 1),
    ("6.3 Biometric Verification Performance Analysis", "29", False, 1),
    ("6.4 Machine Learning Defaulter Radar: Evaluation & Validation", "30", False, 1),
    ("6.5 Security and Adversarial Penetration Testing", "32", False, 1),
    ("6.6 User Experience and Qualitative Institutional Impact", "33", False, 1),
    ("", "", False, 0),
    ("CHAPTER 7: CONCLUSIONS AND FUTURE SCOPE", "34", True, 0),
    ("7.1 Comprehensive Summary of Project Achievements", "34", False, 1),
    ("7.2 Critical Reflection on Ethical AI, Data Privacy, and Compliance", "35", False, 1),
    ("7.3 Limitations of Current Prototype and Threats to Validity", "35", False, 1),
    ("7.4 Strategic Future Scope and Phased Research Roadmap", "36", False, 1),
    ("7.5 Concluding Remarks", "36", False, 1),
    ("", "", False, 0),
    ("REFERENCES", "37", True, 0),
    ("APPENDICES", "40", True, 0),
    ("APPENDIX A: CORE VERIFICATION ALGORITHMS", "40", False, 1),
    ("APPENDIX B: DATABASE SCHEMA & MIGRATIONS", "43", False, 1),
    ("APPENDIX C: API ENDPOINT CATALOG (REST & WEBSOCKETS)", "45", False, 1)
]

for title, page_no, is_bold, indent_level in toc_entries:
    if not title:
        p_blank = doc.add_paragraph()
        p_blank.paragraph_format.space_before = Pt(0)
        p_blank.paragraph_format.space_after = Pt(3)
        continue

    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.space_before = Pt(2) if is_bold else Pt(0)

    # Indentation for sub-sections
    if indent_level == 1:
        p.paragraph_format.left_indent = Cm(0.7)

    # Add right tab stop with dot leader at 14.5 cm
    p.paragraph_format.tab_stops.add_tab_stop(tab_position, WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)

    # Title text
    run_title = p.add_run(title)
    run_title.font.name = "Times New Roman"
    run_title.font.size = Pt(11.5) if not is_bold else Pt(12)
    run_title.font.bold = is_bold

    # Tab character (generates dots automatically!)
    p.add_run("\t")

    # Page number
    run_page = p.add_run(page_no)
    run_page.font.name = "Times New Roman"
    run_page.font.size = Pt(11.5) if not is_bold else Pt(12)
    run_page.font.bold = is_bold

output_filename = "Table_of_Contents_GTBIT.docx"
doc.save(output_filename)
print(f"[SUCCESS] Native dot-leader Table of Contents saved to: {output_filename}")
