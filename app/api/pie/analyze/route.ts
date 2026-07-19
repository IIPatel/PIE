import { NextResponse } from "next/server";
import { createOpenAIClient, PRODUCT_ANALYSIS_MODEL } from "@/lib/pie/openai";
import { buildProductAnalysisInput, PRODUCT_ANALYSIS_SYSTEM_PROMPT } from "@/lib/pie/prompt";
import {
  productIntelligenceReportSchema,
  type ProductIntelligenceReport,
} from "@/lib/pie/report";

type AnalyzeProductRequest = {
  projectId?: string;
  projectName?: string;
  productTitle?: string;
  supplierName?: string;
  supplierUrl?: string;
  supplierInformation?: string;
  sellerNotes?: string;
};

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function normalizeString(value: unknown): string {
  return isString(value) ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: AnalyzeProductRequest;

  try {
    body = (await request.json()) as AnalyzeProductRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const projectId = normalizeString(body.projectId);
  const supplierInformation = normalizeString(body.supplierInformation);

  if (!projectId) {
    return NextResponse.json({ error: "Project ID is required." }, { status: 400 });
  }

  if (!supplierInformation) {
    return NextResponse.json(
      { error: "Supplier Product Information is required before analysis." },
      { status: 400 },
    );
  }

  try {
    const client = createOpenAIClient();
    const response = await client.responses.create({
      model: PRODUCT_ANALYSIS_MODEL,
      instructions: PRODUCT_ANALYSIS_SYSTEM_PROMPT,
      input: buildProductAnalysisInput({
        projectName: normalizeString(body.projectName),
        productTitle: normalizeString(body.productTitle),
        supplierName: normalizeString(body.supplierName),
        supplierUrl: normalizeString(body.supplierUrl),
        supplierInformation,
        sellerNotes: normalizeString(body.sellerNotes),
      }),
      text: {
        format: {
          type: "json_schema",
          name: "product_intelligence_report",
          strict: true,
          schema: productIntelligenceReportSchema,
        },
      },
    });

    const report = JSON.parse(response.output_text) as ProductIntelligenceReport;

    return NextResponse.json({ report });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to analyze product.";
    const status = message.includes("OPENAI_API_KEY") ? 500 : 502;

    return NextResponse.json({ error: message }, { status });
  }
}
