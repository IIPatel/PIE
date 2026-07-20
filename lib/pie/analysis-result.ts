import { infographicPlanSchema, type InfographicPlan } from "@/lib/pie/infographic-plan";
import {
  productIntelligenceReportSchema,
  type ProductIntelligenceReport,
} from "@/lib/pie/report";

export type ProductAnalysisResult = {
  report: ProductIntelligenceReport;
  plan: InfographicPlan;
};

export const productAnalysisResultSchema = {
  type: "object",
  additionalProperties: false,
  required: ["report", "plan"],
  properties: {
    report: productIntelligenceReportSchema,
    plan: infographicPlanSchema,
  },
} as const;
