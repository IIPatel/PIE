import { NextResponse } from "next/server";
import { toFile } from "openai";
import { createOpenAIClient } from "@/lib/pie/openai";

const OPENAI_IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2";

type SupplierImageInput = {
  fileName?: string;
  fileType?: string;
  dataUrl?: string;
};

type GenerateInfographicRequest = {
  projectId?: string;
  assetTitle?: string;
  prompt?: string;
  supplierImages?: SupplierImageInput[];
};

function normalizeString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseDataUrl(dataUrl: string): { buffer: Buffer; mediaType: string } | undefined {
  const match = dataUrl.match(/^data:([-\w/+.;=]+);base64,(.+)$/);

  if (!match?.[1] || !match[2]) {
    return undefined;
  }

  return {
    buffer: Buffer.from(match[2], "base64"),
    mediaType: match[1],
  };
}

export async function POST(request: Request) {
  let body: GenerateInfographicRequest;

  try {
    body = (await request.json()) as GenerateInfographicRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const projectId = normalizeString(body.projectId);
  const assetTitle = normalizeString(body.assetTitle);
  const prompt = normalizeString(body.prompt);
  const supplierImages = Array.isArray(body.supplierImages) ? body.supplierImages : [];

  if (!projectId) {
    return NextResponse.json({ error: "Project ID is required." }, { status: 400 });
  }

  if (!assetTitle) {
    return NextResponse.json({ error: "Asset title is required." }, { status: 400 });
  }

  if (!prompt) {
    return NextResponse.json({ error: "Image prompt is required." }, { status: 400 });
  }

  try {
    const client = createOpenAIClient();
    const imageFiles = await Promise.all(
      supplierImages
        .map((image) => {
          const dataUrl = normalizeString(image.dataUrl);
          const parsedImage = dataUrl ? parseDataUrl(dataUrl) : undefined;

          if (!parsedImage) {
            return undefined;
          }

          return toFile(
            parsedImage.buffer,
            normalizeString(image.fileName) || "supplier-product-image.png",
            { type: normalizeString(image.fileType) || parsedImage.mediaType },
          );
        })
        .filter((imageFile): imageFile is Promise<File> => Boolean(imageFile)),
    );

    const groundedPrompt = imageFiles.length
      ? prompt
      : `${prompt}\n\nGrounding image note: No uploaded supplier product images were available. Generate using only the verified facts above and do not invent visual product details.`;

    const imageResponse = imageFiles.length
      ? await client.images.edit({
          model: OPENAI_IMAGE_MODEL,
          image: imageFiles,
          prompt: groundedPrompt,
          size: "1024x1024",
        })
      : await client.images.generate({
          model: OPENAI_IMAGE_MODEL,
          prompt: groundedPrompt,
          size: "1024x1024",
        });

    const image = imageResponse.data?.[0];
    const imageData = image?.b64_json ? `data:image/png;base64,${image.b64_json}` : image?.url;

    if (!imageData) {
      return NextResponse.json({ error: "Image generation response was empty." }, { status: 502 });
    }

    return NextResponse.json({ imageData });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to generate infographic.";
    const status = message.includes("OPENAI_API_KEY") ? 500 : 502;

    return NextResponse.json({ error: message }, { status });
  }
}
