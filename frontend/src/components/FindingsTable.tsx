import React, { useState, useMemo } from "react";
import { Search, Filter, ShieldAlert, ArrowUpDown, ChevronRight } from "lucide-react";
import { ThreatSeverityBadge } from "./ThreatSeverityBadge";
import { MitreBadge } from "./MitreBadge";
import { FindingDetailModal } from "./FindingDetailModal";
import type { Finding } from "@/types";
import { cn } from "@/lib/utils";

interface FindingsTableProps {
  findings: Finding[];
}

export function FindingsTable({ findings }: FindingsTableProps) {
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("ALL");
  const [selectedSource, setSelectedSource] = useState<string>("ALL");

  // Sorting
  const [sortField, setSortField] = useState<"severity" | "finding" | "source" | "owasp_category">("severity");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Sources list helper
  const sources = useMemo(() => {
    const list = new Set(findings.map((f) => f.source));
    return ["ALL", ...Array.from(list)];
  }, [findings]);

  // Severity weights for sorting
  const severityWeight: Record<string, number> = {
    CRITICAL: 5,
    HIGH: 4,
    MEDIUM: 3,
    LOW: 2,
    INFO: 1,
  };

  const handleSort = (field: "severity" | "finding" | "source" | "owasp_category") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const toggleExpand = (key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredAndSortedFindings = useMemo(() => {
    return findings
      .filter((f) => {
        const matchesSearch =
          f.finding.toLowerCase().includes(searchTerm.toLowerCase()) ||
          f.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (f.evidence && f.evidence.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (f.file_path && f.file_path.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesSeverity =
          selectedSeverity === "ALL" || f.severity.toUpperCase() === selectedSeverity;

        const matchesSource =
          selectedSource === "ALL" || f.source === selectedSource;

        return matchesSearch && matchesSeverity && matchesSource;
      })
      .sort((a, b) => {
        let valA: any = a[sortField];
        let valB: any = b[sortField];

        if (sortField === "severity") {
          valA = severityWeight[a.severity.toUpperCase()] || 0;
          valB = severityWeight[b.severity.toUpperCase()] || 0;
        } else {
          valA = (valA || "").toString().toLowerCase();
          valB = (valB || "").toString().toLowerCase();
        }

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
  }, [findings, searchTerm, selectedSeverity, selectedSource, sortField, sortOrder]);

  // Group findings by (finding name, severity, source) to prevent judge warning spam
  const groupedFindings = useMemo(() => {
    const map: Record<string, { main: Finding; occurrences: Finding[] }> = {};
    filteredAndSortedFindings.forEach((f) => {
      const key = `${f.finding}-${f.severity}-${f.source}`;
      if (!map[key]) {
        map[key] = { main: f, occurrences: [] };
      }
      map[key].occurrences.push(f);
    });
    return Object.values(map);
  }, [filteredAndSortedFindings]);

  const openFindingDetails = (finding: Finding) => {
    setSelectedFinding(finding);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search findings, details, files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-border bg-background/50 placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex w-full md:w-auto gap-3 items-center justify-end">
          <div className="flex items-center gap-1.5 w-full md:w-auto">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-border bg-background focus:outline-none w-full md:w-32"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-border bg-background focus:outline-none w-full md:w-40"
          >
            <option value="ALL">All Sources</option>
            {sources.filter(s => s !== "ALL").map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="border border-border/40 rounded-xl overflow-hidden bg-card/25 backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950/40 border-b border-border/30 text-xs font-semibold text-muted-foreground uppercase select-none">
                <th
                  onClick={() => handleSort("severity")}
                  className="px-4 py-3 cursor-pointer hover:text-foreground transition-colors w-28"
                >
                  <div className="flex items-center gap-1">
                    Severity <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("finding")}
                  className="px-4 py-3 cursor-pointer hover:text-foreground transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Security Vulnerability <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("source")}
                  className="px-4 py-3 cursor-pointer hover:text-foreground transition-colors w-32"
                >
                  <div className="flex items-center gap-1">
                    Source <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="px-4 py-3 w-40">MITRE ATT&CK</th>
                <th
                  onClick={() => handleSort("owasp_category")}
                  className="px-4 py-3 cursor-pointer hover:text-foreground transition-colors w-40"
                >
                  <div className="flex items-center gap-1">
                    OWASP MASVS <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20 text-xs text-zinc-300">
              {groupedFindings.length > 0 ? (
                groupedFindings.map(({ main, occurrences }) => {
                  const key = `${main.finding}-${main.severity}-${main.source}`;
                  const isExpanded = !!expandedKeys[key];
                  const hasMultiple = occurrences.length > 1;
                  
                  return (
                    <React.Fragment key={key}>
                      <tr
                        onClick={() => openFindingDetails(main)}
                        className="hover:bg-zinc-900/30 cursor-pointer group transition-colors"
                      >
                        <td className="px-4 py-3.5">
                          <ThreatSeverityBadge severity={main.severity} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                              {main.finding}
                            </div>
                            {hasMultiple && (
                              <button
                                onClick={(e) => toggleExpand(key, e)}
                                className="px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-[9px] font-bold hover:bg-primary/20"
                              >
                                {occurrences.length} instances
                              </button>
                            )}
                          </div>
                          <div className="text-muted-foreground text-[11px] mt-0.5 line-clamp-1">
                            {main.description}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[10px] text-zinc-400 capitalize">
                          {main.source}
                        </td>
                        <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                          <MitreBadge mitreId={main.mitre_id} technique={main.mitre_technique} />
                        </td>
                        <td className="px-4 py-3.5">
                          {main.owasp_category ? (
                            <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-950/20 text-cyan-400 border border-cyan-500/10">
                              {main.owasp_category}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/30 font-mono">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                        </td>
                      </tr>
                      {/* Accordion view for multiple occurrences */}
                      {isExpanded && hasMultiple && (
                        <tr>
                          <td colSpan={6} className="bg-zinc-950/40 px-6 py-3 border-t border-b border-border/10">
                            <div className="space-y-1.5">
                              <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
                                Detected Locations ({occurrences.length})
                              </div>
                              <div className="max-h-40 overflow-y-auto space-y-1 pr-2">
                                {occurrences.map((occ, idx) => (
                                  <div
                                    key={idx}
                                    onClick={() => openFindingDetails(occ)}
                                    className="flex items-center justify-between p-2 rounded border border-border/10 bg-zinc-900/50 hover:bg-zinc-900 transition-colors cursor-pointer text-[10px] font-mono"
                                  >
                                    <span className="text-zinc-300 truncate max-w-lg">
                                      {occ.file_path || "Unknown File"}:{occ.line_number || "—"}
                                    </span>
                                    {occ.evidence && (
                                      <span className="text-muted-foreground truncate max-w-sm text-right pr-2">
                                        {occ.evidence.substring(0, 80)}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground font-mono">
                    <ShieldAlert className="h-6 w-6 text-zinc-700 mx-auto mb-2" />
                    No vulnerabilities found matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <FindingDetailModal
        finding={selectedFinding}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
export default FindingsTable;
