// APKShield AI — API Client (Axios-based)
import axios from "axios";
import type {
  UploadResponse,
  AnalysisDetail,
  FindingsResponse,
  ThreatIntel,
  DashboardStats,
  CopilotExplanation,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 30000,
});

// ─── Upload ───────────────────────────────────────────────────────────────────
export async function uploadAPK(
  file: File,
  onProgress?: (pct: number) => void
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post<UploadResponse>("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });
  return data;
}

// ─── Analysis ─────────────────────────────────────────────────────────────────
export async function triggerAnalysis(analysisId: string): Promise<void> {
  await api.post(`/analyze/${analysisId}`);
}

export async function getAnalysis(analysisId: string): Promise<AnalysisDetail> {
  const { data } = await api.get<AnalysisDetail>(`/analysis/${analysisId}`);
  return data;
}

export async function getFindings(
  analysisId: string,
  filters?: { source?: string; severity?: string }
): Promise<FindingsResponse> {
  const { data } = await api.get<FindingsResponse>(`/findings/${analysisId}`, {
    params: filters,
  });
  return data;
}

// ─── Threat Intelligence ──────────────────────────────────────────────────────
export async function getThreatIntel(analysisId: string): Promise<ThreatIntel> {
  const { data } = await api.get<ThreatIntel>(`/threat-intel/${analysisId}`);
  return data;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<DashboardStats>("/dashboard/stats");
  return data;
}

// ─── AI Copilot ───────────────────────────────────────────────────────────────
export async function explainFinding(
  findingId: string
): Promise<CopilotExplanation> {
  const { data } = await api.get<CopilotExplanation>(
    `/copilot/explain/${findingId}`
  );
  return data;
}

// ─── Report Download ──────────────────────────────────────────────────────────
export function getReportUrl(analysisId: string, format: "json" | "html" | "pdf") {
  return `${API_URL}/api/v1/report/${analysisId}?format=${format}`;
}

export async function downloadReport(analysisId: string, format: "json" | "html" | "pdf") {
  const url = getReportUrl(analysisId, format);
  const link = document.createElement("a");
  link.href = url;
  link.download = `apkshield_report_${analysisId.slice(0, 8)}.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ─── Phase 2: Dynamic Analysis ────────────────────────────────────────────────
export async function runPhase2AI(analysisId: string): Promise<{ status: string; analysis_id: string; message: string }> {
  const { data } = await api.post(`/analysis/${analysisId}/run-phase2-ai`);
  return data;
}

