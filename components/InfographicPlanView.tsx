/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { generateImagePrompt, type GeneratedImagePrompt } from "@/lib/pie/image-prompt";
import {
  readGeneratedAssetsForProject,
  saveGeneratedAsset,
  type GeneratedAsset,
} from "@/lib/generated-assets";
import type {
  InfographicGraphic,
  InfographicPlan,
  VerifiedFact,
} from "@/lib/pie/infographic-plan";
import type { UploadedSupplierImage } from "@/lib/projects";

type InfographicPlanViewProps = {
  plan: InfographicPlan;
  projectId: string;
  supplierImages: UploadedSupplierImage[];
};

export function InfographicPlanView({ plan, projectId, supplierImages }: InfographicPlanViewProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function handleCopyJson() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(plan, null, 2));
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <section className="report-card" aria-labelledby="plan-title">
      <div className="report-header">
        <div>
          <p className="eyebrow">Infographic Planner</p>
          <h2 id="plan-title">Etsy listing graphics plan</h2>
        </div>
        <button className="secondary-action enabled-action" type="button" onClick={handleCopyJson}>
          Copy JSON
        </button>
      </div>

      <div className="report-grid">
        <PlanSection title="Product Type" items={[plan.productType]} />
        <PlanSection title="Optimal Graphic Count" items={[String(plan.optimalGraphicCount)]} />
        <PlanSection title="Confidence" items={[plan.confidence]} />
        <PlanSection title="Overall Assessment" items={[plan.overallAssessment]} />
        <GraphicsSection graphics={plan.graphics} projectId={projectId} supplierImages={supplierImages} />
        <PlanSection title="Missing Information" items={plan.missingInformation} />
      </div>

      <p className="copy-status" aria-live="polite">
        {copyStatus === "copied" ? "Infographic plan JSON copied." : null}
        {copyStatus === "failed" ? "Copy failed. Please try again." : null}
      </p>
    </section>
  );
}

type PlanSectionProps = {
  title: string;
  items: string[];
};

function PlanSection({ title, items }: PlanSectionProps) {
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

type GraphicsSectionProps = {
  graphics: InfographicGraphic[];
  projectId: string;
  supplierImages: UploadedSupplierImage[];
};

function GraphicsSection({ graphics, projectId, supplierImages }: GraphicsSectionProps) {
  const [generatedPrompts, setGeneratedPrompts] = useState<Record<string, GeneratedImagePrompt>>({});
  const [promptCopyStatus, setPromptCopyStatus] = useState<Record<string, "idle" | "copied" | "failed">>({});
  const [generatedAssets, setGeneratedAssets] = useState<Record<string, GeneratedAsset>>(() =>
    Object.fromEntries(
      readGeneratedAssetsForProject(projectId).map((asset) => [asset.assetTitle, asset]),
    ),
  );
  const [assetStatus, setAssetStatus] = useState<Record<string, "idle" | "loading" | "error">>({});
  const [assetErrors, setAssetErrors] = useState<Record<string, string>>({});

  function handleGeneratePrompt(graphic: InfographicGraphic) {
    setGeneratedPrompts((currentPrompts) => ({
      ...currentPrompts,
      [graphic.title]: generateImagePrompt(graphic),
    }));
    setPromptCopyStatus((currentStatus) => ({ ...currentStatus, [graphic.title]: "idle" }));
  }

  async function handleCopyPrompt(prompt: GeneratedImagePrompt) {
    try {
      await navigator.clipboard.writeText(JSON.stringify(prompt, null, 2));
      setPromptCopyStatus((currentStatus) => ({ ...currentStatus, [prompt.title]: "copied" }));
    } catch {
      setPromptCopyStatus((currentStatus) => ({ ...currentStatus, [prompt.title]: "failed" }));
    }
  }

  async function handleGenerateInfographic(graphic: InfographicGraphic) {
    const prompt = generatedPrompts[graphic.title] || generateImagePrompt(graphic);

    setGeneratedPrompts((currentPrompts) => ({ ...currentPrompts, [graphic.title]: prompt }));
    setAssetStatus((currentStatus) => ({ ...currentStatus, [graphic.title]: "loading" }));
    setAssetErrors((currentErrors) => ({ ...currentErrors, [graphic.title]: "" }));

    try {
      const response = await fetch("/api/pie/generate-infographic", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId,
          assetTitle: graphic.title,
          prompt: prompt.imagePrompt,
          supplierImages,
        }),
      });

      const result = (await response.json()) as { imageData?: string; error?: string };

      if (!response.ok || !result.imageData) {
        throw new Error(result.error || "The generated infographic response was incomplete.");
      }

      const asset: GeneratedAsset = {
        id: crypto.randomUUID(),
        projectId,
        assetTitle: graphic.title,
        prompt: prompt.imagePrompt,
        imageData: result.imageData,
        createdAt: new Date().toISOString(),
      };

      saveGeneratedAsset(asset);
      setGeneratedAssets((currentAssets) => ({ ...currentAssets, [graphic.title]: asset }));
      setAssetStatus((currentStatus) => ({ ...currentStatus, [graphic.title]: "idle" }));
    } catch (error) {
      setAssetStatus((currentStatus) => ({ ...currentStatus, [graphic.title]: "error" }));
      setAssetErrors((currentErrors) => ({
        ...currentErrors,
        [graphic.title]: error instanceof Error ? error.message : "Unable to generate infographic.",
      }));
    }
  }

  return (
    <section className="report-section infographic-graphics-section">
      <h3>Infographic Assets</h3>
      {graphics.length ? (
        <div className="infographic-graphics-list">
          {graphics.map((graphic) => (
            <article className="infographic-graphic" key={graphic.title}>
              <h4>Graphic Title</h4>
              <p>{graphic.title}</p>
              <h4>Communication Goal</h4>
              <p>{graphic.communicationGoal}</p>
              <VerifiedFacts facts={graphic.verifiedFacts} />
              <h4>Recommended Supplier Images or Image Types</h4>
              <ListOrFallback items={graphic.recommendedImageTypes} />
              <h4>Why This Graphic Exists</h4>
              <p>{graphic.whyThisGraphicExists}</p>
              <button
                className="secondary-action enabled-action"
                type="button"
                onClick={() => handleGeneratePrompt(graphic)}
              >
                Generate Prompt
              </button>
              {generatedPrompts[graphic.title] ? (
                <PromptCodeBlock
                  copyStatus={promptCopyStatus[graphic.title] || "idle"}
                  prompt={generatedPrompts[graphic.title]}
                  onCopy={handleCopyPrompt}
                />
              ) : null}
              <button
                className="secondary-action enabled-action"
                type="button"
                disabled={assetStatus[graphic.title] === "loading"}
                onClick={() => handleGenerateInfographic(graphic)}
              >
                {generatedAssets[graphic.title] ? "Regenerate Infographic" : "Generate Infographic"}
              </button>
              <p className="copy-status" aria-live="polite">
                {assetStatus[graphic.title] === "loading" ? "Generating infographic..." : null}
              </p>
              {assetErrors[graphic.title] ? (
                <p className="form-error" role="alert">
                  {assetErrors[graphic.title]}
                </p>
              ) : null}
              {generatedAssets[graphic.title] ? (
                <GeneratedAssetPreview asset={generatedAssets[graphic.title]} />
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <p>Not provided</p>
      )}
    </section>
  );
}

type VerifiedFactsProps = {
  facts: VerifiedFact[];
};

function VerifiedFacts({ facts }: VerifiedFactsProps) {
  return (
    <div className="graphic-facts">
      <h4>Verified Supplier Facts</h4>
      {facts.length ? (
        <div className="verified-facts-list">
          {facts.map((fact) => (
            <article className="verified-fact" key={`${fact.fact}-${fact.evidence}`}>
              <p>{fact.fact}</p>
              <h5>Evidence:</h5>
              <blockquote>&ldquo;{fact.evidence}&rdquo;</blockquote>
              <h5>Confidence:</h5>
              <p>{formatConfidence(fact.confidence)}</p>
            </article>
          ))}
        </div>
      ) : (
        <p>Not provided</p>
      )}
    </div>
  );
}

type ListOrFallbackProps = {
  items: string[];
};

function ListOrFallback({ items }: ListOrFallbackProps) {
  return items.length ? (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  ) : (
    <p>Not provided</p>
  );
}

function formatConfidence(confidence: VerifiedFact["confidence"]): string {
  return confidence[0].toUpperCase() + confidence.slice(1);
}


type PromptCodeBlockProps = {
  prompt: GeneratedImagePrompt;
  copyStatus: "idle" | "copied" | "failed";
  onCopy: (prompt: GeneratedImagePrompt) => void;
};

function PromptCodeBlock({ prompt, copyStatus, onCopy }: PromptCodeBlockProps) {
  return (
    <section className="prompt-block" aria-label={`${prompt.title} image-generation prompt`}>
      <div className="prompt-block-header">
        <h4>Image-generation prompt</h4>
        <button className="text-button" type="button" onClick={() => onCopy(prompt)}>
          Copy
        </button>
      </div>
      <pre>
        <code>{JSON.stringify(prompt, null, 2)}</code>
      </pre>
      <p className="copy-status" aria-live="polite">
        {copyStatus === "copied" ? "Prompt copied." : null}
        {copyStatus === "failed" ? "Copy failed. Please try again." : null}
      </p>
    </section>
  );
}


type GeneratedAssetPreviewProps = {
  asset: GeneratedAsset;
};

function GeneratedAssetPreview({ asset }: GeneratedAssetPreviewProps) {
  return (
    <section className="generated-asset-preview" aria-label={`${asset.assetTitle} generated infographic`}>
      <h4>Generated infographic preview</h4>
      <img src={asset.imageData} alt={`Generated infographic preview for ${asset.assetTitle}`} />
      <div className="generated-asset-actions">
        <a className="secondary-action enabled-action" href={asset.imageData} download={`${asset.assetTitle}.png`}>
          Download
        </a>
      </div>
    </section>
  );
}
