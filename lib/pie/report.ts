export const PIE_REPORTS_STORAGE_KEY = "groundedlistings.pie.reports.v1";

export type ProductIntelligenceReport = {
  summary: string;
  productType: string;
  verifiedFacts: string[];
  missingInformation: string[];
  recommendedAssets: string[];
  confidence: "low" | "medium" | "high";
  overallAssessment: string;
};

export type StoredProductIntelligenceReport = {
  id: string;
  projectId: string;
  createdAt: string;
  report: ProductIntelligenceReport;
};

export const productIntelligenceReportSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "summary",
    "productType",
    "verifiedFacts",
    "missingInformation",
    "recommendedAssets",
    "confidence",
    "overallAssessment",
  ],
  properties: {
    summary: {
      type: "string",
      description: "A concise summary of the product based only on supplied information.",
    },
    productType: {
      type: "string",
      description: "A short normalized product type, such as ceramic mug or canvas tote bag.",
    },
    verifiedFacts: {
      type: "array",
      description: "Supplier-supported facts that can be used in listing planning.",
      items: { type: "string" },
    },
    missingInformation: {
      type: "array",
      description: "Important information missing from the supplied text.",
      items: { type: "string" },
    },
    recommendedAssets: {
      type: "array",
      description: "Recommended listing assets to create later from the verified facts.",
      items: { type: "string" },
    },
    confidence: {
      type: "string",
      enum: ["low", "medium", "high"],
      description: "Confidence in the report based on the completeness and specificity of supplied information.",
    },
    overallAssessment: {
      type: "string",
      description: "A short seller-facing assessment of readiness for listing asset planning.",
    },
  },
} as const;

export function readStoredReports(): StoredProductIntelligenceReport[] {
  if (typeof window === "undefined") {
    return [];
  }

  const storedReports = window.localStorage.getItem(PIE_REPORTS_STORAGE_KEY);

  if (!storedReports) {
    return [];
  }

  try {
    const reports = JSON.parse(storedReports);
    return Array.isArray(reports) ? reports : [];
  } catch {
    return [];
  }
}

export function readLatestReport(projectId: string): StoredProductIntelligenceReport | undefined {
  return readStoredReports().find((storedReport) => storedReport.projectId === projectId);
}

export function saveReport(storedReport: StoredProductIntelligenceReport): void {
  const reports = readStoredReports();
  const nextReports = [
    storedReport,
    ...reports.filter((existingReport) => existingReport.projectId !== storedReport.projectId),
  ];

  window.localStorage.setItem(PIE_REPORTS_STORAGE_KEY, JSON.stringify(nextReports));
}
