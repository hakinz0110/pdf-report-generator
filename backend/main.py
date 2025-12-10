from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.units import inch
import json
import csv
import io
from datetime import datetime

app = FastAPI(title="PDF Report Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Sample data for demo
sample_data = [
    {"name": "Product A", "sales": 1200, "revenue": 24000, "growth": "12%"},
    {"name": "Product B", "sales": 850, "revenue": 17000, "growth": "8%"},
    {"name": "Product C", "sales": 2100, "revenue": 42000, "growth": "25%"},
    {"name": "Product D", "sales": 650, "revenue": 13000, "growth": "-3%"},
    {"name": "Product E", "sales": 1800, "revenue": 36000, "growth": "18%"},
]

def generate_pdf(data: list, title: str = "Sales Report") -> io.BytesIO:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch)
    elements = []
    styles = getSampleStyleSheet()
    
    # Title
    title_style = ParagraphStyle('Title', parent=styles['Heading1'], fontSize=24, spaceAfter=20, textColor=colors.HexColor('#4F46E5'))
    elements.append(Paragraph(title, title_style))
    
    # Date
    date_style = ParagraphStyle('Date', parent=styles['Normal'], fontSize=10, textColor=colors.gray)
    elements.append(Paragraph(f"Generated on: {datetime.now().strftime('%B %d, %Y')}", date_style))
    elements.append(Spacer(1, 20))
    
    # Summary
    total_sales = sum(item.get('sales', 0) for item in data)
    total_revenue = sum(item.get('revenue', 0) for item in data)
    summary_style = ParagraphStyle('Summary', parent=styles['Normal'], fontSize=12, spaceAfter=10)
    elements.append(Paragraph(f"<b>Total Sales:</b> {total_sales:,} units", summary_style))
    elements.append(Paragraph(f"<b>Total Revenue:</b> ${total_revenue:,}", summary_style))
    elements.append(Spacer(1, 20))
    
    # Table
    if data:
        headers = list(data[0].keys())
        table_data = [headers] + [[str(row.get(h, '')) for h in headers] for row in data]
        
        table = Table(table_data, repeatRows=1)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4F46E5')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#F3F4F6')),
            ('GRID', (0, 0), (-1, -1), 1, colors.white),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F9FAFB')]),
        ]))
        elements.append(table)
    
    doc.build(elements)
    buffer.seek(0)
    return buffer

@app.get("/")
def root():
    return {"message": "PDF Report Generator API", "endpoints": ["/generate", "/upload"]}

@app.get("/generate")
def generate_sample_report():
    """Generate a sample PDF report with demo data"""
    pdf_buffer = generate_pdf(sample_data, "Sales Performance Report")
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=report.pdf"}
    )

@app.post("/upload")
async def upload_and_generate(file: UploadFile = File(...)):
    """Upload CSV/JSON and generate PDF report"""
    content = await file.read()
    
    if file.filename.endswith('.json'):
        data = json.loads(content.decode())
    elif file.filename.endswith('.csv'):
        reader = csv.DictReader(io.StringIO(content.decode()))
        data = list(reader)
    else:
        return {"error": "Unsupported file format. Use CSV or JSON."}
    
    pdf_buffer = generate_pdf(data, f"Report: {file.filename}")
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={file.filename.rsplit('.', 1)[0]}_report.pdf"}
    )

@app.get("/sample-data")
def get_sample_data():
    """Get sample data for preview"""
    return sample_data
