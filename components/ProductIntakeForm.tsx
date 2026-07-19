"use client";

import { useEffect, useMemo, useState } from "react";
import { ProductIntelligenceReport } from "@/components/ProductIntelligenceReport";
import {
  createEmptyIntake,
  getProjectStatus,
  readProject,
  saveProject,
  type ProductIntake,
  type Project,
} from "@/lib/projects";
import {
  readLatestReport,
  saveReport,
  type ProductIntelligenceReport as ProductIntelligenceReportType,
} from "@/lib/pie/report";

type ProductIntakeFormProps = {
  projectId: string;
};

export function ProductIntakeForm({ projectId }: ProductIntakeFormProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [intake, setIntake] = useState<ProductIntake>(createEmptyIntake());
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [report, setReport] = useState<ProductIntelligenceReportType | null>(null);
  const [analysisState, setAnalysisState] = useState<"idle" | "loading" | "error">("idle");
  const [analysisError, setAnalysisError] = useState("");
  const [loadState, setLoadState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    const storedProject = readProject(projectId);

    if (!storedProject) {
      setLoadState("missing");
      return;
    }

    const normalizedProject: Project = {
      ...storedProject,
      intake: {
        ...createEmptyIntake(storedProject.intake.productTitle),
        ...storedProject.intake,
      },
    };

    setProject(normalizedProject);
    setIntake(normalizedProject.intake);
    setReport(readLatestReport(projectId)?.report ?? null);
    setLoadState("ready");
  }, [projectId]);

  const projectIdForAutosave = project?.id;

  useEffect(() => {
    if (!projectIdForAutosave || loadState !== "ready") {
      return;
    }

    const timeout = window.setTimeout(() => {
      setProject((currentProject) => {
        if (!currentProject) {
          return currentProject;
        }

        const updatedProject: Project = {
          ...currentProject,
          intake,
          updatedAt: new Date().toISOString(),
        };

        saveProject(updatedProject);
        return updatedProject;
      });
      setSavedAt(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [intake, loadState, projectIdForAutosave]);

  const status = useMemo(() => (project ? getProjectStatus({ ...project, intake }) : "Draft"), [
    intake,
    project,
  ]);

  const canAnalyze = Boolean(intake.supplierInformation.trim()) && analysisState !== "loading";

  function updateField(field: keyof ProductIntake, value: string) {
    setSavedAt(null);
    setAnalysisError("");
    setIntake((currentIntake) => ({ ...currentIntake, [field]: value }));
  }

  async function handleAnalyze() {
    if (!project || !intake.supplierInformation.trim()) {
      setAnalysisError("Paste supplier product information before analyzing.");
      return;
    }

    setAnalysisState("loading");
    setAnalysisError("");

    try {
      const response = await fetch("/api/pie/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id,
          projectName: project.name,
          productTitle: intake.productTitle,
          supplierName: intake.supplierName,
          supplierUrl: intake.supplierUrl,
          supplierInformation: intake.supplierInformation,
          sellerNotes: intake.sellerNotes,
        }),
      });

      const result = (await response.json()) as {
        report?: ProductIntelligenceReportType;
        error?: string;
      };

      if (!response.ok || !result.report) {
        throw new Error(result.error || "The analysis response was incomplete.");
      }

      saveReport({
        id: crypto.randomUUID(),
        projectId: project.id,
        createdAt: new Date().toISOString(),
        report: result.report,
      });
      setReport(result.report);
      setAnalysisState("idle");
    } catch (error) {
      setAnalysisState("error");
      setAnalysisError(error instanceof Error ? error.message : "Unable to analyze product.");
    }
  }

  if (loadState === "loading") {
    return <p className="panel">Loading project…</p>;
  }

  if (loadState === "missing" || !project) {
    return (
      <section className="panel" aria-labelledby="missing-project-title">
        <h1 id="missing-project-title">Project not found</h1>
        <p className="lede">Create a new project to begin supplier product intake.</p>
      </section>
    );
  }

  return (
    <section className="workspace" aria-labelledby="project-title">
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Supplier Product Intake</p>
          <h1 id="project-title">{project.name}</h1>
        </div>
        <div className="status-stack" aria-label="Project save status">
          <span className="status-badge">{status}</span>
          <span className="save-indicator" aria-live="polite">
            {savedAt ? `Saved ${savedAt}` : "Saving changes locally…"}
          </span>
        </div>
      </header>

      <form className="form-card intake-card">
        <div className="field-group">
          <label htmlFor="product-title">Product title</label>
          <input
            id="product-title"
            name="productTitle"
            type="text"
            value={intake.productTitle}
            onChange={(event) => updateField("productTitle", event.target.value)}
            placeholder="Ceramic mug, 11 oz"
          />
        </div>

        <div className="field-group">
          <label htmlFor="supplier-name">Supplier Name</label>
          <input
            id="supplier-name"
            name="supplierName"
            type="text"
            value={intake.supplierName}
            onChange={(event) => updateField("supplierName", event.target.value)}
            placeholder="Print provider or marketplace"
          />
        </div>

        <div className="field-group">
          <label htmlFor="supplier-url">Supplier URL</label>
          <input
            id="supplier-url"
            name="supplierUrl"
            type="url"
            value={intake.supplierUrl}
            onChange={(event) => updateField("supplierUrl", event.target.value)}
            placeholder="https://supplier.example/product"
          />
        </div>

        <div className="field-group">
          <label htmlFor="supplier-information">Supplier Product Information</label>
          <textarea
            id="supplier-information"
            name="supplierInformation"
            value={intake.supplierInformation}
            onChange={(event) => updateField("supplierInformation", event.target.value)}
            placeholder="Paste supplier descriptions, specs, materials, sizing, care instructions, and fulfillment notes here."
            rows={14}
          />
        </div>

        <div className="field-group">
          <label htmlFor="seller-notes">Seller Notes <span>(internal only)</span></label>
          <textarea
            id="seller-notes"
            name="sellerNotes"
            value={intake.sellerNotes}
            onChange={(event) => updateField("sellerNotes", event.target.value)}
            placeholder="Private notes, concerns, or reminders for the seller."
            rows={5}
          />
        </div>

        <div className="analysis-actions">
          <button
            className="secondary-action enabled-action"
            type="button"
            disabled={!canAnalyze}
            onClick={handleAnalyze}
          >
            {analysisState === "loading" ? "Analyzing…" : "Analyze Product"}
          </button>
          <p className="field-help" aria-live="polite">
            {analysisState === "loading"
              ? "Analyzing supplier text with the Product Intelligence Engine…"
              : "Text-only analysis. Images and multimodal grounding are not included yet."}
          </p>
        </div>

        {analysisError ? (
          <div className="analysis-error" role="alert">
            <p>{analysisError}</p>
            <button className="text-button" type="button" onClick={handleAnalyze}>
              Try again
            </button>
          </div>
        ) : null}
      </form>

      {report ? (
        <ProductIntelligenceReport report={report} />
      ) : (
        <section className="panel">
          <h2>Product Intelligence Report</h2>
          <p className="field-help">
            Paste supplier product information, then analyze the product to generate a simple structured report.
          </p>
        </section>
      )}
    </section>
  );
}
