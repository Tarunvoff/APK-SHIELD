"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileCode, AlertTriangle, ShieldCheck, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { useUpload } from "@/hooks/useUpload";
import { triggerAnalysis } from "@/lib/api";
import { formatBytes } from "@/lib/utils";

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const { file, progress, uploading, error, selectFile, upload, reset } = useUpload();
  const [pipelineStarting, setPipelineStarting] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      selectFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      selectFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleUploadAndAnalyze = async () => {
    try {
      const uploadResp = await upload();
      if (uploadResp && uploadResp.analysis_id) {
        setPipelineStarting(true);
        // Start background pipeline run
        await triggerAnalysis(uploadResp.analysis_id);
        // Redirect to analysis details dashboard page
        router.push(`/analysis/${uploadResp.analysis_id}`);
      }
    } catch (err) {
      console.error("Pipeline start failed:", err);
      setPipelineStarting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="border-b border-border/20 pb-6">
        <h1 className="text-3xl font-black tracking-tight text-glow">
          APK Security Ingestion
        </h1>
        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
          Ingest raw Android mobile applications (APK) to initiate automated static verification rules.
        </p>
      </div>

      {/* Main Upload Box */}
      <div className="space-y-4">
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-all bg-card/10 min-h-[300px] relative overflow-hidden ${
            dragActive ? "border-primary bg-primary/5 shadow-[0_0_20px_rgba(6,182,212,0.1)]" : "border-border/60"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".apk"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading || pipelineStarting}
          />

          {!file ? (
            <div className="space-y-4 flex flex-col items-center select-none">
              <div className="p-4 rounded-full bg-zinc-900 border border-border">
                <Upload className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">
                  Drag and drop APK file here
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Accepts only Android .apk files (max 150MB)
                </p>
              </div>
              <button
                type="button"
                onClick={onButtonClick}
                disabled={uploading || pipelineStarting}
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border rounded-lg text-xs font-bold text-foreground transition-all cursor-pointer"
              >
                Browse Local Files
              </button>
            </div>
          ) : (
            <div className="w-full max-w-md space-y-5">
              <div className="flex items-center gap-4 p-4 border border-border/60 bg-zinc-900/40 rounded-xl">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <FileCode className="h-6 w-6" />
                </div>
                <div className="text-left truncate flex-1">
                  <p className="text-xs font-bold text-foreground truncate">{file.name}</p>
                  <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{formatBytes(file.size)}</p>
                </div>
              </div>

              {/* Progress bars */}
              {uploading && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-mono text-muted-foreground">
                    <span>
                      {pipelineStarting 
                        ? "🚀 Orchestrating backend tools..." 
                        : `Uploading: ${progress}%`}
                    </span>
                    <span>{progress === 100 ? "Finalizing" : `${progress}%`}</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-850 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-cyan-400 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 justify-center pt-2">
                {!uploading && !pipelineStarting ? (
                  <>
                    <button
                      type="button"
                      onClick={reset}
                      className="px-4 py-2 border rounded-lg text-xs font-bold text-zinc-400 hover:bg-zinc-900 transition-colors cursor-pointer"
                    >
                      Clear File
                    </button>
                    <button
                      type="button"
                      onClick={handleUploadAndAnalyze}
                      className="px-5 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-lg hover:bg-primary/95 shadow-[0_0_12px_rgba(6,182,212,0.2)] transition-all cursor-pointer"
                    >
                      Start Analysis Pipeline
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary font-mono animate-pulse">
                    <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                    {pipelineStarting ? "Triggering static scanner traces..." : "Uploading APK archive..."}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Error Feedback */}
        {error && (
          <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 text-xs flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-0.5">Ingestion Guard Rejected:</span>
              {error}
            </div>
          </div>
        )}

        {/* Security Warning Notice */}
        <div className="border border-border/40 bg-card/5 rounded-xl p-5 space-y-2">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
            <ShieldCheck className="h-4.5 w-4.5 text-primary" />
            Privacy & Sandbox Isolation
          </h4>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            APK Shield AI is designed for localized enterprise operations. When you upload a mobile package, the file stays on-premises. External lookup operations (such as VirusTotal) query strictly via SHA256 hashes — the binary archive itself never leaves your infrastructure.
          </p>
        </div>
      </div>
    </div>
  );
}
