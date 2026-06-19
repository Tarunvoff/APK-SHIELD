import React, { useState } from "react";
import { Download, FileJson, FileCode, FileText, Loader2 } from "lucide-react";
import { downloadReport } from "@/lib/api";

interface ReportExporterProps {
  analysisId: string;
}

export function ReportExporter({ analysisId }: ReportExporterProps) {
  const [downloading, setDownloading] = useState<Record<string, boolean>>({
    json: false,
    html: false,
    pdf: false,
  });

  const handleDownload = async (format: "json" | "html" | "pdf") => {
    setDownloading((prev) => ({ ...prev, [format]: true }));
    try {
      await downloadReport(analysisId, format);
    } catch (err) {
      console.error(`Failed to download report in ${format} format:`, err);
      alert(`Failed to download report in ${format.toUpperCase()} format. Make sure WeasyPrint is installed for PDF downloads.`);
    } finally {
      setDownloading((prev) => ({ ...prev, [format]: false }));
    }
  };

  return (
    <div className="bg-card/20 border border-border/40 rounded-xl p-5 space-y-4">
      <div>
        <h3 className="text-sm font-bold tracking-tight">Export Audit Report</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Download security report in standard formats</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        {/* PDF Button */}
        <button
          onClick={() => handleDownload("pdf")}
          disabled={downloading.pdf}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-200 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
        >
          {downloading.pdf ? (
            <Loader2 className="h-4 w-4 animate-spin text-red-400" />
          ) : (
            <FileText className="h-4 w-4 text-red-400" />
          )}
          Download PDF Report
        </button>

        {/* HTML Button */}
        <button
          onClick={() => handleDownload("html")}
          disabled={downloading.html}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-orange-500/20 bg-orange-500/10 hover:bg-orange-500/20 text-orange-200 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
        >
          {downloading.html ? (
            <Loader2 className="h-4 w-4 animate-spin text-orange-400" />
          ) : (
            <FileCode className="h-4 w-4 text-orange-400" />
          )}
          Download HTML Report
        </button>

        {/* JSON Button */}
        <button
          onClick={() => handleDownload("json")}
          disabled={downloading.json}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
        >
          {downloading.json ? (
            <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
          ) : (
            <FileJson className="h-4 w-4 text-zinc-400" />
          )}
          Download JSON Data
        </button>
      </div>
    </div>
  );
}
export default ReportExporter;
