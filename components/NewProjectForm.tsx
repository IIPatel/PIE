"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createEmptyIntake, saveProject, type Project } from "@/lib/projects";

export function NewProjectForm() {
  const router = useRouter();
  const [projectName, setProjectName] = useState("");
  const [productTitle, setProductTitle] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedProjectName = projectName.trim();
    const trimmedProductTitle = productTitle.trim();

    if (!trimmedProjectName) {
      setError("Enter a project name to continue.");
      return;
    }

    const now = new Date().toISOString();
    const project: Project = {
      id: crypto.randomUUID(),
      name: trimmedProjectName,
      createdAt: now,
      updatedAt: now,
      intake: createEmptyIntake(trimmedProductTitle),
    };

    saveProject(project);
    router.push(`/project/${project.id}`);
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <div className="field-group">
        <label htmlFor="project-name">Project name</label>
        <input
          id="project-name"
          name="projectName"
          type="text"
          value={projectName}
          onChange={(event) => {
            setProjectName(event.target.value);
            setError("");
          }}
          autoComplete="off"
          placeholder="Holiday mug listing"
          required
        />
      </div>

      <div className="field-group">
        <label htmlFor="product-title">Supplier product title</label>
        <input
          id="product-title"
          name="productTitle"
          type="text"
          value={productTitle}
          onChange={(event) => setProductTitle(event.target.value)}
          autoComplete="off"
          placeholder="Ceramic mug, 11 oz"
        />
        <p className="field-help">Optional for now; you can add full supplier details later.</p>
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <button className="primary-action button-action" type="submit">
        Create Project
      </button>
    </form>
  );
}
