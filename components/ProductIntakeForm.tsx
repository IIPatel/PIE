"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createEmptyIntake,
  getProjectStatus,
  readProject,
  saveProject,
  type ProductIntake,
  type Project,
} from "@/lib/projects";

type ProductIntakeFormProps = {
  projectId: string;
};

export function ProductIntakeForm({ projectId }: ProductIntakeFormProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [intake, setIntake] = useState<ProductIntake>(createEmptyIntake());
  const [savedAt, setSavedAt] = useState<string | null>(null);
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

  function updateField(field: keyof ProductIntake, value: string) {
    setSavedAt(null);
    setIntake((currentIntake) => ({ ...currentIntake, [field]: value }));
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

        <button className="secondary-action" type="button" disabled>
          Analyze Product
        </button>
      </form>
    </section>
  );
}
