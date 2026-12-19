import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
import json
import sys
import os

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
FACULTY_INFO_FILE = os.path.join(SCRIPT_DIR, 'faculty_info.json')

DEFAULT_FACULTY_INFO = {

}

FACULTY_INFO = {}
if os.path.exists(FACULTY_INFO_FILE):
    try:
        with open(FACULTY_INFO_FILE, 'r', encoding='utf-8') as f:
            FACULTY_INFO = json.load(f)
    except Exception:
        FACULTY_INFO = DEFAULT_FACULTY_INFO
else:
    FACULTY_INFO = DEFAULT_FACULTY_INFO

def generate_course_distribution_docx(json_input_path='course_data.json', output_docx_path=None, semester='Fall 2026', department='Department of Civil Engineering', university='Bangladesh University of Business and Technology'):
    if not os.path.isabs(json_input_path):
        json_input_path = os.path.join(SCRIPT_DIR, json_input_path)
        
    if not os.path.exists(json_input_path):
        print(f"Error: {json_input_path} not found.")
        return

    if not output_docx_path:
        safe_sem = semester.replace(' ', '_')
        output_docx_path = os.path.join(SCRIPT_DIR, f'Course_Distribution_{safe_sem}.docx')

    with open(json_input_path, 'r', encoding='utf-8') as f:
        courses = json.load(f)

    doc = docx.Document()
    
    # Page setup - 0.5 inch narrow margins
    for section in doc.sections:
        section.top_margin = Inches(0.5)
        section.bottom_margin = Inches(0.5)
        section.left_margin = Inches(0.5)
        section.right_margin = Inches(0.5)

    # Title Header Block
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(4)
    
    r1 = p.add_run(f'{university}\n')
    r1.bold = True
    r1.font.size = Pt(13)
    r1.font.name = 'Times New Roman'

    r2 = p.add_run(f'{department}\n')
    r2.bold = True
    r2.font.size = Pt(12)
    r2.font.name = 'Times New Roman'

    r3 = p.add_run('Course Distribution\n')
    r3.bold = True
    r3.font.size = Pt(11)
    r3.font.name = 'Times New Roman'

    r4 = p.add_run(f'{semester}')
    r4.bold = True
    r4.font.size = Pt(11)
    r4.font.name = 'Times New Roman'

    # Group courses by faculty
    faculty_groups = {}
    unassigned_courses = []

    for c in courses:
        fac = (c.get('faculty_code') or '').strip().upper()
        if fac:
            if fac not in faculty_groups:
                faculty_groups[fac] = []
            faculty_groups[fac].append(c)
        else:
            unassigned_courses.append(c)

    table = doc.add_table(rows=1, cols=9)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    # Header Row
    headers = [
        'Name of the Faculty, Designation, Dept.',
        'Intake-Section',
        'Regular/Evening',
        'Course Code',
        'Course Title',
        'Contact Hour',
        'Credit',
        'Number of Students',
        'Number of Courses'
    ]
    
    hdr_row = table.rows[0]
    for idx, text in enumerate(headers):
        cell = hdr_row.cells[idx]
        cell.text = text
        for paragraph in cell.paragraphs:
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in paragraph.runs:
                run.bold = True
                run.font.size = Pt(9.5)
                run.font.name = 'Times New Roman'
        tcPr = cell._tc.get_or_add_tcPr()
        shd = parse_xml(r'<w:shd {} w:fill="EAEAEA"/>'.format(nsdecls('w')))
        tcPr.append(shd)

    # Populate assigned faculty courses
    for fac_code, fac_courses in faculty_groups.items():
        # Sort courses: Regular shift first, then Evening shift
        sorted_courses = sorted(fac_courses, key=lambda x: (0 if x.get('shift') == 'Day' else 1, x.get('course_code', '')))
        
        total_courses = len(sorted_courses)
        regular_count = min(total_courses, 4)
        extra_count = max(0, total_courses - 4)

        fac_info_text = FACULTY_INFO.get(fac_code, f"{fac_code}\nLecturer, {department}")
        calc_text = f"Regular = {regular_count}\nExtra = {extra_count}"

        for c_idx, course in enumerate(sorted_courses):
            row_cells = table.add_row().cells
            
            if c_idx == 0:
                row_cells[0].text = fac_info_text
                row_cells[8].text = calc_text
            else:
                row_cells[0].text = ''
                row_cells[8].text = ''

            row_cells[1].text = str(course.get('intake_section', ''))
            row_cells[2].text = 'Regular' if course.get('shift') == 'Day' else 'Evening'
            row_cells[3].text = str(course.get('course_code', ''))
            row_cells[4].text = str(course.get('course_title', ''))
            row_cells[5].text = str(course.get('contact_hour', ''))
            row_cells[6].text = str(course.get('credit', ''))
            row_cells[7].text = str(course.get('students', ''))

            # Apply font formatting
            for col_idx, cell in enumerate(row_cells):
                for p_idx, paragraph in enumerate(cell.paragraphs):
                    paragraph.paragraph_format.space_after = Pt(1)
                    paragraph.paragraph_format.space_before = Pt(1)
                    for run in paragraph.runs:
                        run.font.size = Pt(9)
                        run.font.name = 'Times New Roman'
                        if col_idx == 0 and c_idx == 0:
                            run.bold = True

        # Empty row separator between faculty blocks
        sep_cells = table.add_row().cells

    doc.save(output_docx_path)
    print(f"Successfully generated DOCX file: {output_docx_path}")

if __name__ == '__main__':
    json_file = sys.argv[1] if len(sys.argv) > 1 else 'course_data.json'
    docx_file = sys.argv[2] if len(sys.argv) > 2 else None
    sem = sys.argv[3] if len(sys.argv) > 3 else 'Fall 2026'
    dept = sys.argv[4] if len(sys.argv) > 4 else 'Department of Civil Engineering'
    generate_course_distribution_docx(json_file, docx_file, semester=sem, department=dept)
