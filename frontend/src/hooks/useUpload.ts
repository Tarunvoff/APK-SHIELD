import { useState } from "react";
import { uploadAPK } from "@/lib/api";

export function useUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisId, setAnalysisId] = useState<string | null>(null);

  const selectFile = (selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith(".apk")) {
      setError("Only .apk files are supported.");
      setFile(null);
      return;
    }
    // 150MB limit validation
    if (selectedFile.size > 150 * 1024 * 1024) {
      setError("File exceeds maximum upload size (150MB).");
      setFile(null);
      return;
    }
    setFile(selectedFile);
    setError(null);
    setProgress(0);
  };

  const upload = async () => {
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      const response = await uploadAPK(file, (pct: number) => {
        setProgress(pct);
      });
      setAnalysisId(response.analysis_id);
      return response;
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "Upload failed. Please try again.");
      setUploading(false);
      throw err;
    }
  };

  const reset = () => {
    setFile(null);
    setProgress(0);
    setUploading(false);
    setError(null);
    setAnalysisId(null);
  };

  return {
    file,
    progress,
    uploading,
    error,
    analysisId,
    selectFile,
    upload,
    reset,
  };
}
