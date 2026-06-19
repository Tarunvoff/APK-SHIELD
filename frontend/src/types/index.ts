// APKShield AI — Global TypeScript Types

export type AnalysisStatus =
  | "uploaded"
  | "threat_intel"
  | "queued"
  | "decompiling"
  | "analyzing"
  | "ai_assessment"
  | "scoring"
  | "report_generation"
  | "completed"
  | "failed";

export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";

export type RiskSeverity = "Severe" | "Critical" | "High" | "Medium" | "Low";

export type MalwareFamily =
  | "Banking Trojan"
  | "Spyware"
  | "Adware"
  | "RAT"
  | "Dropper"
  | "Phishing APK"
  | "Credential Stealer"
  | "Ransomware"
  | "Stalkerware"
  | "Potentially Unwanted App"
  | "Unknown";

// ─── Upload ───────────────────────────────────────────────────────────────────
export interface UploadResponse {
  analysis_id: string;
  filename: string;
  original_filename: string;
  file_size: number;
  sha256: string;
  md5: string;
  sha1: string;
  status: string;
  threat_intel_triggered: boolean;
  message: string;
}

// ─── Analysis ─────────────────────────────────────────────────────────────────
export interface AnalysisDetail {
  analysis_id: string;
  filename: string;
  original_filename: string;
  file_size: number;
  sha256: string;
  md5: string;
  sha1: string;
  status: AnalysisStatus;
  package_name?: string;
  app_name?: string;
  version_name?: string;
  version_code?: string;
  min_sdk?: string;
  target_sdk?: string;
  certificate_info?: CertificateInfo;
  risk_score?: number;
  risk_severity?: RiskSeverity;
  score_breakdown?: ScoreBreakdown;
  malware_family?: MalwareFamily;
  malware_sub_family?: string;
  malware_confidence?: number;
  ai_summary?: string;
  ai_assessment?: AIAssessment;
  pipeline_stages?: Record<string, string>;
  error_message?: string | null;
  created_at: string;
  completed_at?: string;
}

export interface CertificateInfo {
  issuer?: string;
  subject?: string;
  serial_number?: string;
  not_valid_before?: string;
  not_valid_after?: string;
  signature_algorithm?: string;
}

export interface ScoreBreakdown {
  permissions: number;
  static_analysis: number;
  owasp_violations: number;
  mobsf: number;
  quark_behavioral: number;
  apkid_sophistication: number;
  ai_assessment: number;
  virustotal: number;
}

// ─── AI Assessment ────────────────────────────────────────────────────────────
export interface AIAssessment {
  malware_family?: MalwareFamilyClassification;
  risk_assessment?: RiskAssessment;
  mitre_attack_summary?: MitreEntry[];
  executive_summary?: string;
  technical_summary?: string;
  remediation_actions?: string[];
}

export interface MalwareFamilyClassification {
  primary: MalwareFamily;
  sub_family?: string;
  confidence: number;
  behavioral_indicators: string[];
  alternative_families: string[];
}

export interface RiskAssessment {
  banking_fraud_risk: Severity;
  credential_theft_risk: Severity;
  otp_interception_risk: Severity;
  data_exfiltration_risk: Severity;
  threat_severity: string;
}

export interface MitreEntry {
  technique_id: string;
  tactic: string;
  technique: string;
  relevance: "HIGH" | "MEDIUM" | "LOW";
}

// ─── Finding ──────────────────────────────────────────────────────────────────
export interface Finding {
  id: string;
  analysis_id: string;
  source: string;
  finding: string;
  category?: string;
  severity: Severity;
  description: string;
  evidence?: string;
  mitre_id?: string;
  mitre_tactic?: string;
  mitre_technique?: string;
  owasp_category?: string;
  cwe?: string;
  file_path?: string;
  line_number?: number;
}

export interface FindingsResponse {
  analysis_id: string;
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  findings: Finding[];
}

// ─── Threat Intelligence ──────────────────────────────────────────────────────
export interface ThreatIntel {
  analysis_id: string;
  sha256: string;
  known_malware: boolean;
  detection_ratio?: string;
  malware_names: string[];
  reputation_score?: number;
  community_votes?: { harmless: number; malicious: number };
  first_seen?: string;
  last_seen?: string;
  vt_link?: string;
  skipped: boolean;
  skip_reason?: string;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardStats {
  summary: {
    total_analyses: number;
    completed_analyses: number;
    average_risk_score: number;
    high_risk_count: number;
    high_risk_percentage: number;
  };
  recent_analyses: RecentAnalysis[];
  malware_family_distribution: { family: string; count: number }[];
  severity_distribution: { severity: string; count: number }[];
  analysis_trend: { date: string; count: number; avg_score: number }[];
}

export interface RecentAnalysis {
  analysis_id: string;
  filename: string;
  status: AnalysisStatus;
  risk_score?: number;
  risk_severity?: string;
  malware_family?: string;
  created_at: string;
}

// ─── AI Copilot ───────────────────────────────────────────────────────────────
export interface CopilotExplanation {
  finding_id: string;
  finding: string;
  mitre_id?: string;
  mitre_tactic?: string;
  mitre_technique?: string;
  explanation: {
    plain_english: string;
    why_dangerous: string;
    real_world_examples: { malware_name: string; description: string }[];
    attack_chain: string;
    mitre_detail: {
      technique_id: string;
      technique: string;
      tactic: string;
      description: string;
    };
    remediation_developer: string[];
    remediation_soc: string[];
  };
}

// ─── Pipeline Stage ───────────────────────────────────────────────────────────
export interface PipelineStage {
  key: string;
  label: string;
  icon: string;
  status: "pending" | "running" | "completed" | "failed";
}
