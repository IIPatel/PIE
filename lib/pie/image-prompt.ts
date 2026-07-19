import type { InfographicGraphic } from "@/lib/pie/infographic-plan";

export type GeneratedImagePrompt = {
  title: string;
  imagePrompt: string;
};

export function generateImagePrompt(graphic: InfographicGraphic): GeneratedImagePrompt {
  const verifiedFacts = graphic.verifiedFacts.map((fact) => `- ${fact.fact}`).join("\n");
  const imageTypes = graphic.recommendedImageTypes.map((imageType) => `- ${imageType}`).join("\n");

  return {
    title: graphic.title,
    imagePrompt: `Create one Etsy listing infographic for a Print-on-Demand product.

Graphic title:
${graphic.title}

Purpose:
${graphic.communicationGoal}

Layout instructions:
- Use a clean vertical Etsy listing graphic composition with generous spacing.
- Keep the product image as the main visual subject.
- Group related details together in clearly separated sections.
- Make the design easy to scan on mobile.

Supplier image(s) to use:
${imageTypes || "- Use the best available supplier product image or request a clear front-facing product image."}

Verified facts that must appear:
${verifiedFacts || "- No verified facts were provided for this graphic. Do not add product claims."}

Typography hierarchy:
- Short descriptive title at the top.
- Medium-weight section labels for grouped information.
- Simple body text for verified facts only.
- Avoid long paragraphs.

Icon suggestions:
- Use simple line icons only when they clarify the verified facts.
- Do not use icons that imply unsupported features, materials, care instructions, shipping, safety, or guarantees.

Color/style guidance:
- Use a clean Etsy-friendly style with neutral backgrounds and strong contrast.
- Keep colors supportive of the product image rather than overpowering it.
- Use minimal decorative elements.

Negative instructions:
Use the uploaded supplier product image as the product reference.

Do not redesign the product.

Do not invent product features.

Do not change colors, materials, finishes, proportions or accessories.

Only create infographic elements around the supplied product.
- Do not generate marketing copy, slogans, unsupported claims, fake badges, reviews, discounts, urgency language, or guarantees.
- Do not add dimensions, materials, compatibility, care instructions, shipping details, variants, or certifications unless listed in the verified facts above.

Why this graphic exists:
${graphic.whyThisGraphicExists}`,
  };
}
