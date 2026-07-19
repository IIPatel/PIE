/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import { InfographicPlanView } from "@/components/InfographicPlanView";
import {
  createEmptyIntake,
  getProjectStatus,
  readProject,
  saveProject,
  type ProductIntake,
  type Project,
  type UploadedSupplierImage,
} from "@/lib/projects";
import { readLatestPlan, savePlan, type InfographicPlan } from "@/lib/pie/infographic-plan";

type ProductIntakeFormProps = {
  projectId: string;
};

export function ProductIntakeForm({ projectId }: ProductIntakeFormProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [intake, setIntake] = useState<ProductIntake>(createEmptyIntake());
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [plan, setPlan] = useState<InfographicPlan | null>(null);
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
        supplierImages: storedProject.intake.supplierImages || [],
      },
    };

    setProject(normalizedProject);
    setIntake(normalizedProject.intake);
    setPlan(readLatestPlan(projectId)?.plan ?? null);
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

  async function handleSupplierImageUpload(files: FileList | null) {
    if (!files?.length) {
      return;
    }

    const uploadedImages = await Promise.all(
      Array.from(files)
        .filter((file) => file.type.startsWith("image/"))
        .map(async (file): Promise<UploadedSupplierImage> => {
          const dataUrl = await readFileAsDataUrl(file);

          return {
            id: crypto.randomUUID(),
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            dataUrl,
            createdAt: new Date().toISOString(),
          };
        }),
    );

    if (!uploadedImages.length) {
      return;
    }

    setSavedAt(null);
    setIntake((currentIntake) => ({
      ...currentIntake,
      supplierImages: [...currentIntake.supplierImages, ...uploadedImages],
    }));
  }

  function removeSupplierImage(imageId: string) {
    setSavedAt(null);
    setIntake((currentIntake) => ({
      ...currentIntake,
      supplierImages: currentIntake.supplierImages.filter((image) => image.id !== imageId),
    }));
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
        plan?: InfographicPlan;
        error?: string;
      };

      if (!response.ok || !result.plan) {
        throw new Error(result.error || "The infographic plan response was incomplete.");
      }

      savePlan({
        id: crypto.randomUUID(),
        projectId: project.id,
        createdAt: new Date().toISOString(),
        plan: result.plan,
      });
      setPlan(result.plan);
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

        <div className="field-group">
          <label htmlFor="supplier-images">Supplier Product Images</label>
          <input
            id="supplier-images"
            name="supplierImages"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => handleSupplierImageUpload(event.target.files)}
          />
          <p className="field-help">
            Optional. Uploaded supplier images are saved locally and sent as product references when generating infographics.
          </p>
          {intake.supplierImages.length ? (
            <div className="supplier-image-grid">
              {intake.supplierImages.map((image) => (
                <figure className="supplier-image-card" key={image.id}>
                  <img src={image.dataUrl} alt={`Supplier product reference: ${image.fileName}`} />
                  <figcaption>{image.fileName}</figcaption>
                  <button className="text-button" type="button" onClick={() => removeSupplierImage(image.id)}>
                    Remove
                  </button>
                </figure>
              ))}
            </div>
          ) : null}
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
              ? "Planning practical Etsy listing graphics from supplier text…"
              : "Text-only planning creates the infographic plan. Uploaded images are used later as visual references when generating infographics."}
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

      {plan ? (
        <InfographicPlanView plan={plan} projectId={project.id} supplierImages={intake.supplierImages} />
      ) : (
        <section className="panel">
          <h2>Infographic Plan</h2>
          <p className="field-help">
            Paste supplier product information, then analyze the product to plan practical Etsy listing graphics.
          </p>
        </section>
      )}
    </section>
  );
}


function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read supplier image."));
    reader.readAsDataURL(file);
  });
}
