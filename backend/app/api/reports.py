"""
APKShield AI — Reports API Router
GET /report/{id}?format=json|html|pdf
"""
import json
import logging
import os
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse, FileResponse, JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.analysis import Analysis, Finding, ThreatIntelligence, AnalysisStatus
from app.utils.database import get_db
from app.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/report/{analysis_id}")
async def get_report(
    analysis_id: str,
    format: str = "json",
    db: AsyncSession = Depends(get_db),
):
    """Generate and download analysis report in JSON, HTML, or PDF format."""
    # Load analysis
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    if analysis.status != AnalysisStatus.COMPLETED:
        raise HTTPException(status_code=400, detail=f"Analysis not completed yet. Status: {analysis.status}")

    # Load findings
    findings_result = await db.execute(select(Finding).where(Finding.analysis_id == analysis_id))
    findings = findings_result.scalars().all()

    # Load threat intel
    ti_result = await db.execute(
        select(ThreatIntelligence).where(ThreatIntelligence.analysis_id == analysis_id)
    )
    ti = ti_result.scalar_one_or_none()

    report_data = _build_report_data(analysis, findings, ti)

    if format == "json":
        return JSONResponse(content=report_data)
    elif format == "html":
        html = _generate_html_report(report_data)
        return HTMLResponse(content=html)
    elif format == "pdf":
        pdf_path = await _generate_pdf_report(report_data, analysis_id)
        return FileResponse(
            pdf_path,
            media_type="application/pdf",
            filename=f"apkshield_report_{analysis_id[:8]}.pdf",
        )
    else:
        raise HTTPException(status_code=400, detail="Invalid format. Use: json, html, pdf")


def _build_report_data(analysis, findings, ti) -> dict:
    """Build the complete report data structure."""
    finding_list = []
    for f in findings:
        finding_list.append({
            "id": str(f.id),
            "source": f.source,
            "finding": f.finding,
            "category": f.category,
            "severity": f.severity.value if hasattr(f.severity, 'value') else f.severity,
            "description": f.description,
            "evidence": f.evidence,
            "mitre_id": f.mitre_id,
            "mitre_tactic": f.mitre_tactic,
            "mitre_technique": f.mitre_technique,
            "owasp_category": f.owasp_category,
            "cwe": f.cwe,
            "file_path": f.file_path,
            "line_number": f.line_number,
        })

    return {
        "report_metadata": {
            "analysis_id": str(analysis.id),
            "generated_at": datetime.utcnow().isoformat(),
            "platform": "APKShield AI v1.0",
        },
        "apk_metadata": {
            "filename": analysis.original_filename,
            "package_name": analysis.package_name,
            "app_name": analysis.app_name,
            "version_name": analysis.version_name,
            "file_size": analysis.file_size,
            "sha256": analysis.sha256,
            "md5": analysis.md5,
            "sha1": analysis.sha1,
            "min_sdk": analysis.min_sdk,
            "target_sdk": analysis.target_sdk,
            "certificate": analysis.certificate_info,
        },
        "threat_intelligence": {
            "known_malware": ti.known_malware if ti else False,
            "detection_ratio": ti.detection_ratio if ti else None,
            "malware_names": ti.malware_names if ti else [],
            "reputation_score": ti.reputation_score if ti else None,
            "vt_link": ti.vt_link if ti else None,
            "skipped": ti.skipped if ti else True,
        } if ti else {"skipped": True},
        "risk_score": {
            "score": analysis.risk_score,
            "severity": analysis.risk_severity,
            "breakdown": analysis.score_breakdown,
        },
        "ai_assessment": {
            "malware_family": analysis.malware_family,
            "malware_sub_family": analysis.malware_sub_family,
            "malware_confidence": analysis.malware_confidence,
            "executive_summary": analysis.ai_summary,
            "full_assessment": analysis.ai_assessment,
        },
        "findings_summary": {
            "total": len(finding_list),
            "critical": sum(1 for f in finding_list if f["severity"] == "CRITICAL"),
            "high": sum(1 for f in finding_list if f["severity"] == "HIGH"),
            "medium": sum(1 for f in finding_list if f["severity"] == "MEDIUM"),
            "low": sum(1 for f in finding_list if f["severity"] == "LOW"),
        },
        "findings": finding_list,
        "analysis_timeline": {
            "uploaded_at": analysis.created_at.isoformat(),
            "started_at": analysis.started_at.isoformat() if analysis.started_at else None,
            "completed_at": analysis.completed_at.isoformat() if analysis.completed_at else None,
        },
    }


def _generate_html_report(data: dict) -> str:
    """Generate HTML report."""
    severity_colors = {
        "CRITICAL": "#ff2d55", "HIGH": "#ff6b35",
        "MEDIUM": "#ffd60a", "LOW": "#30d158", "INFO": "#636366"
    }
    risk_color = {
        "Severe": "#ff2d55", "Critical": "#ff6b35", "High": "#ff9f0a",
        "Medium": "#ffd60a", "Low": "#30d158"
    }.get(data["risk_score"].get("severity", "Medium"), "#636366")

    findings_rows = ""
    for f in data["findings"]:
        color = severity_colors.get(f["severity"], "#636366")
        mitre = f"{f['mitre_id']} · {f['mitre_technique']}" if f.get("mitre_id") else "—"
        findings_rows += f"""
        <tr>
          <td><span style="color:{color};font-weight:bold">{f['severity']}</span></td>
          <td>{f['finding']}</td>
          <td>{f['source']}</td>
          <td>{mitre}</td>
          <td>{f.get('owasp_category') or '—'}</td>
        </tr>"""

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>APKShield AI Report — {data['apk_metadata']['filename']}</title>
  <style>
    body{{font-family:'Segoe UI',sans-serif;background:#0d0d0d;color:#e0e0e0;margin:0;padding:40px}}
    h1{{color:#00d4ff;border-bottom:2px solid #00d4ff;padding-bottom:10px}}
    h2{{color:#7dd3fc;margin-top:30px}}
    .badge{{padding:4px 10px;border-radius:4px;font-size:12px;font-weight:bold}}
    .risk-score{{font-size:48px;font-weight:bold;color:{risk_color}}}
    table{{width:100%;border-collapse:collapse;margin:15px 0}}
    th{{background:#1a1a2e;color:#00d4ff;padding:10px;text-align:left}}
    td{{padding:8px;border-bottom:1px solid #333}}
    tr:hover{{background:#1a1a1a}}
    .summary-grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:15px;margin:20px 0}}
    .summary-card{{background:#1a1a2e;border:1px solid #333;border-radius:8px;padding:15px;text-align:center}}
    .summary-card .num{{font-size:32px;font-weight:bold;color:#00d4ff}}
    .family-tag{{background:#1e3a5f;color:#7dd3fc;padding:5px 12px;border-radius:20px;font-size:14px}}
    pre{{background:#111;padding:15px;border-radius:6px;overflow-x:auto;font-size:12px}}
  </style>
</head>
<body>
  <h1>🛡️ APKShield AI — Security Analysis Report</h1>
  <p>Generated: {data['report_metadata']['generated_at']} | Platform: {data['report_metadata']['platform']}</p>

  <h2>📦 APK Metadata</h2>
  <table><tr><th>Field</th><th>Value</th></tr>
    <tr><td>Filename</td><td>{data['apk_metadata']['filename']}</td></tr>
    <tr><td>Package Name</td><td>{data['apk_metadata'].get('package_name','—')}</td></tr>
    <tr><td>Version</td><td>{data['apk_metadata'].get('version_name','—')}</td></tr>
    <tr><td>SHA256</td><td><code>{data['apk_metadata']['sha256']}</code></td></tr>
    <tr><td>File Size</td><td>{data['apk_metadata']['file_size']:,} bytes</td></tr>
  </table>

  <h2>🎯 Risk Score</h2>
  <div class="risk-score">{data['risk_score']['score']}/100</div>
  <p>Severity: <strong style="color:{risk_color}">{data['risk_score']['severity']}</strong></p>

  <h2>🦠 AI Malware Assessment</h2>
  <p>Family: <span class="family-tag">{data['ai_assessment']['malware_family'] or 'Unknown'}</span>
  &nbsp; Confidence: {round((data['ai_assessment'].get('malware_confidence') or 0)*100)}%</p>
  <p>{data['ai_assessment'].get('executive_summary','')}</p>

  <h2>📊 Findings Summary</h2>
  <div class="summary-grid">
    <div class="summary-card"><div class="num" style="color:#ff2d55">{data['findings_summary']['critical']}</div>Critical</div>
    <div class="summary-card"><div class="num" style="color:#ff6b35">{data['findings_summary']['high']}</div>High</div>
    <div class="summary-card"><div class="num" style="color:#ffd60a">{data['findings_summary']['medium']}</div>Medium</div>
    <div class="summary-card"><div class="num" style="color:#30d158">{data['findings_summary']['low']}</div>Low</div>
  </div>

  <h2>🔍 Detailed Findings</h2>
  <table>
    <tr><th>Severity</th><th>Finding</th><th>Source</th><th>MITRE</th><th>OWASP</th></tr>
    {findings_rows}
  </table>
</body>
</html>"""


async def _generate_pdf_report(data: dict, analysis_id: str) -> str:
    """Generate PDF from HTML report using WeasyPrint."""
    try:
        from weasyprint import HTML
        html_content = _generate_html_report(data)
        pdf_dir = os.path.join(settings.analysis_dir, analysis_id)
        os.makedirs(pdf_dir, exist_ok=True)
        pdf_path = os.path.join(pdf_dir, "report.pdf")
        HTML(string=html_content).write_pdf(pdf_path)
        return pdf_path
    except ImportError:
        raise HTTPException(status_code=501, detail="PDF generation requires WeasyPrint")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")
