import { useState, useEffect, useCallback, useRef } from "react";
import { getAnalysis, getFindings, getThreatIntel, triggerAnalysis as triggerAnalysisAPI } from "@/lib/api";
import type { AnalysisDetail, Finding, ThreatIntel } from "@/types";

export function useAnalysis(id?: string) {
  const [analysis, setAnalysis] = useState<AnalysisDetail | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [threatIntel, setThreatIntel] = useState<ThreatIntel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchDetails = useCallback(async () => {
    if (!id) return;
    try {
      const data = await getAnalysis(id);
      setAnalysis(data);

      if (data.status === "completed") {
        const [fResp, ti] = await Promise.all([
          getFindings(id),
          getThreatIntel(id),
        ]);
        setFindings(fResp.findings ?? (fResp as any));
        setThreatIntel(ti);
      }
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "Failed to load analysis details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;

    fetchDetails();

    const checkAndPoll = () => {
      if (
        analysis &&
        analysis.status !== "completed" &&
        analysis.status !== "failed"
      ) {
        pollTimerRef.current = setTimeout(async () => {
          await fetchDetails();
          checkAndPoll();
        }, 3000);
      }
    };

    checkAndPoll();

    return () => {
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current);
      }
    };
  }, [id, fetchDetails, analysis?.status]);

  const triggerAnalysis = async () => {
    if (!id) return;
    try {
      setLoading(true);
      await triggerAnalysisAPI(id);
      // Re-fetch analysis after triggering pipeline
      await fetchDetails();
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to start analysis");
    } finally {
      setLoading(false);
    }
  };

  return {
    analysis,
    findings,
    threatIntel,
    loading,
    error,
    refresh: fetchDetails,
    triggerAnalysis,
  };
}
