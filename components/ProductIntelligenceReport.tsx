"use client";

import { useState } from "react";
import type { ProductIntelligenceReport as ProductIntelligenceReportType } from "@/lib/pie/report";

type ProductIntelligenceReportProps = {
  report: ProductIntelligenceReportType;
};

export function ProductIntelligenceReport({ report }: ProductIntelligenceReportProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function handleCopyJson() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <section className="report-card" aria-labelledby="report-title">
      <div className="report-header">
        <div>
          <p className="eyebrow">Product Intelligence Report</p>
          <h2 id="report-title">Text-only supplier analysis</h2>
        </div>
        <button className="secondary-action enabled-action" type="button" onClick={handleCopyJson}>
          Copy JSON
        </button>
      </div>

      <div className="report-grid">
        <ReportSection title="Summary" items={[report.summary]} />
        <ReportSection title="Product Type" items={[report.productType]} />
        <ReportSection title="Confidence" items={[report.confidence]} />
        <ReportSection title="Overall Assessment" items={[report.overallAssessment]} />
        <ReportSection title="Verified Facts" items={report.verifiedFacts} />
        <ReportSection title="Missing Information" items={report.missingInformation} />
        <ReportSection title="Recommended Assets" items={report.recommendedAssets} />
      </div>

      <p className="copy-status" aria-live="polite">
        {copyStatus === "copied" ? "Report JSON copied." : null}
        {copyStatus === "failed" ? "Copy failed. Please try again." : null}
      </p>
    </section>
  );
}

type ReportSectionProps = {
  title: string;
  items: string[];
};

function ReportSection({ title, items }: ReportSectionProps) {
  return (
    <section className="report-section">
      <h3>{title}</h3>
      {items.length > 1 ? (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p>{items[0] || "Not provided"}</p>
      )}
    </section>
  );
}
