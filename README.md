# GroundedListings

GroundedListings is an AI-powered Product Intelligence platform for Print-on-Demand sellers.

Instead of jumping straight to marketing copy or image generation, GroundedListings starts with product intake: sellers paste supplier product information, the app creates a structured Infographic Plan, and future milestones will use that grounded product knowledge to generate listing assets.

## Problem It Solves

Print-on-Demand sellers often work from messy supplier descriptions, scattered product specs, and incomplete fulfillment notes. That makes it easy to accidentally invent claims, miss important listing details, or create marketing assets before understanding what is actually supported by supplier evidence.

GroundedListings helps sellers:

- Capture supplier product information in one focused workspace.
- Separate supplier/product intake from later marketing generation.
- Generate an intentionally simple AI infographic plan from supplier text.
- Group verified facts into practical Etsy listing graphics with goals, image recommendations, confidence, and missing information.
- Build toward a future Product Intelligence Engine that grounds every listing claim in supplier evidence.

## How to Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the app:

```text
http://localhost:3000
```

Run static checks:

```bash
npm run lint
npm run typecheck
```

Create a production build:

```bash
npm run build
```

## Required Environment Variables

Create a local environment file such as `.env.local` and add:

```bash
OPENAI_API_KEY=your_openai_api_key
```

Optional:

```bash
OPENAI_MODEL=gpt-4o-mini
OPENAI_IMAGE_MODEL=image 2.0
```

If `OPENAI_MODEL` is not set, the app defaults to `gpt-4o-mini` for product analysis. If `OPENAI_IMAGE_MODEL` is not set, the app defaults to `image 2.0` for infographic generation.

The OpenAI API key is required for the text-only Product Intelligence analysis endpoint and the infographic generation endpoint:

```text
/api/pie/analyze
/api/pie/generate-infographic
```

Project, infographic plan, uploaded supplier image, and generated asset data are currently stored in browser `localStorage`.

## Current Milestone Status

Implemented Sprint 1 MVP pieces:

- Minimal Next.js App Router scaffold.
- Landing page at `/`.
- New project flow at `/new`.
- Project intake route at `/project/[id]`.
- Browser localStorage persistence for projects.
- Supplier Product Information intake textarea.
- Optional Supplier Name, Supplier URL, and internal Seller Notes fields.
- Autosave with a visible saved indicator.
- Text-only infographic planning through `/api/pie/analyze`.
- Simple structured `InfographicPlan` with:
  - `productType`
  - `optimalGraphicCount`
  - `graphics`
  - `missingInformation`
  - `confidence`
  - `overallAssessment`
- Copy JSON button for the generated plan.
- Per-graphic image prompt generation with copyable JSON prompt blocks.
- Supplier product image upload, local previews, and image-reference payloads for infographic generation.
- OpenAI image generation for each planned infographic, with generated asset previews, download links, regenerate controls, and separate localStorage persistence.

Not implemented yet:

- Authentication.
- Database persistence.
- Multimodal analysis.
- Evidence citations or grounded source spans beyond the current supplier text excerpts.
- Payment system.

## Planned Roadmap

### Sprint 1 Completion

- Polish the text-only product intake and Infographic Plan flow.
- Improve demo-ready copy, loading states, and error handling.
- Add basic example supplier text for demos.

### Sprint 2

- Add schema validation for project intake and PIE responses.
- Add unit and component tests for storage, forms, and plan rendering.
- Add a more durable storage layer or export/import support.
- Improve plan confidence and missing-information handling.

### Future Product Intelligence Engine

- Add image upload for supplier product images.
- Extend the PIE to multimodal analysis using supplier text and images.
- Ground every extracted fact in supplier evidence.
- Separate customer-facing facts from seller-only information more rigorously.
- Recommend an optimal listing asset plan.
- Generate grounded infographic and listing assets only after the product knowledge layer and prompt planner are complete.
