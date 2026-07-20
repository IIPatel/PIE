export const PIE_PLANS_STORAGE_KEY = "groundedlistings.pie.infographicPlans.v1";

export type VerifiedFact = {
  fact: string;
  evidence: string;
  confidence: "high" | "medium" | "low";
};

export type InfographicGraphic = {
  title: string;
  communicationGoal: string;
  verifiedFacts: VerifiedFact[];
  recommendedImageTypes: string[];
  whyThisGraphicExists: string;
};

export type InfographicPlan = {
  productType: string;
  optimalGraphicCount: number;
  graphics: InfographicGraphic[];
  missingInformation: string[];
  confidence: "low" | "medium" | "high";
  overallAssessment: string;
};

export type StoredInfographicPlan = {
  id: string;
  projectId: string;
  createdAt: string;
  plan: InfographicPlan;
};

export const infographicPlanSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "productType",
    "optimalGraphicCount",
    "graphics",
    "missingInformation",
    "confidence",
    "overallAssessment",
  ],
  properties: {
    productType: {
      type: "string",
      description: "A short normalized product type, such as ceramic mug or canvas tote bag.",
    },
    optimalGraphicCount: {
      type: "number",
      description: "The optimal number of listing graphics for this product based on supplied facts.",
    },
    graphics: {
      type: "array",
      description:
        "The practical listing graphics a seller should design for an Etsy / Print-on-Demand listing.",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "title",
          "communicationGoal",
          "verifiedFacts",
          "recommendedImageTypes",
          "whyThisGraphicExists",
        ],
        properties: {
          title: {
            type: "string",
            description: "A clear working title for the listing graphic.",
          },
          communicationGoal: {
            type: "string",
            description: "The buyer question or listing communication goal this graphic should address.",
          },
          verifiedFacts: {
            type: "array",
            description:
              "The supplier-backed facts that belong on this specific graphic. Omit facts without evidence.",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["fact", "evidence", "confidence"],
              properties: {
                fact: {
                  type: "string",
                  description: "A concise factual claim directly supported by the supplied product text.",
                },
                evidence: {
                  type: "string",
                  description:
                    "The exact quote or excerpt from the supplier information that supports the fact.",
                },
                confidence: {
                  type: "string",
                  enum: ["high", "medium", "low"],
                  description: "Confidence that the evidence directly supports the fact.",
                },
              },
            },
          },
          recommendedImageTypes: {
            type: "array",
            description:
              "Uploaded supplier images to use, or practical image types to request/use if images are not uploaded yet.",
            items: { type: "string" },
          },
          whyThisGraphicExists: {
            type: "string",
            description: "One sentence explaining why this graphic belongs in the Etsy listing.",
          },
        },
      },
    },
    missingInformation: {
      type: "array",
      description: "Important information missing from the supplied text before designing final graphics.",
      items: { type: "string" },
    },
    confidence: {
      type: "string",
      enum: ["low", "medium", "high"],
      description: "Confidence in the plan based on the completeness and specificity of supplied information.",
    },
    overallAssessment: {
      type: "string",
      description: "A short seller-facing assessment of readiness to design Etsy listing graphics.",
    },
  },
} as const;

export function readStoredPlans(): StoredInfographicPlan[] {
  if (typeof window === "undefined") {
    return [];
  }

  const storedPlans = window.localStorage.getItem(PIE_PLANS_STORAGE_KEY);

  if (!storedPlans) {
    return [];
  }

  try {
    const plans = JSON.parse(storedPlans);
    return Array.isArray(plans) ? plans : [];
  } catch {
    return [];
  }
}

export function readLatestPlan(projectId: string): StoredInfographicPlan | undefined {
  return readStoredPlans().find((storedPlan) => storedPlan.projectId === projectId);
}

export function savePlan(storedPlan: StoredInfographicPlan): void {
  const plans = readStoredPlans();
  const nextPlans = [
    storedPlan,
    ...plans.filter((existingPlan) => existingPlan.projectId !== storedPlan.projectId),
  ];

  window.localStorage.setItem(PIE_PLANS_STORAGE_KEY, JSON.stringify(nextPlans));
}
