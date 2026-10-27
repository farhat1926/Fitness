
import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY belum diatur di file .env");
}

const ai = new GoogleGenAI({ apiKey });

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const getMimeType = (
  filePath: string,
  uploadedMimeType?: string
): string => {
  // Gunakan MIME type dari file upload jika tersedia.
  if (uploadedMimeType?.startsWith("image/")) {
    return uploadedMimeType;
  }

  const extension = path.extname(filePath).toLowerCase();

  const mimeTypes: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".heic": "image/heic",
    ".heif": "image/heif",
  };

  const mimeType = mimeTypes[extension];

  if (!mimeType) {
    throw new Error(
      `Format gambar tidak didukung. Path: ${filePath}, ekstensi: ${
        extension || "(kosong)"
      }`
    );
  }

  return mimeType;
};

export const analyzeImage = async (
  filePath: string,
  uploadedMimeType?: string
) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) {
      throw new Error(`File gambar tidak ditemukan: ${filePath || "(kosong)"}`);
    }

    const mimeType = getMimeType(filePath, uploadedMimeType);

    const base64ImageFile = fs.readFileSync(filePath, {
      encoding: "base64",
    });

    const contents = [
      {
        inlineData: {
          mimeType,
          data: base64ImageFile,
        },
      },
      {
        text: `
Analyze the food shown in the image.

Return valid JSON containing:
- food_name: food name as a string, or null
- calories: estimated calories as a number, or null
- protein: estimated protein in grams as a number, or null
- carbohydrates: estimated carbohydrates in grams as a number, or null
- fat: estimated fat in grams as a number, or null

Estimate nutritional values only when reasonably possible.
If the food cannot be identified, return null for unavailable fields.
Return JSON only.
        `,
      },
    ];

    const config = {
      responseMimeType: "application/json",
      responseJsonSchema: {
        type: "object",
        properties: {
          food_name: { type: ["string", "null"] },
          calories: { type: ["number", "null"] },
          protein: { type: ["number", "null"] },
          carbohydrates: { type: ["number", "null"] },
          fat: { type: ["number", "null"] },
        },
        required: [
          "food_name",
          "calories",
          "protein",
          "carbohydrates",
          "fat",
        ],
        additionalProperties: false,
      },
    };

    let response;

    // Maksimal 2 percobaan untuk gangguan sementara.
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents,
          config,
        });

        break;
      } catch (error: any) {
        const status = Number(error?.status ?? error?.code);
        const retryable = [429, 500, 502, 503, 504].includes(status);

        if (!retryable || attempt === 2) {
          throw error;
        }

        await sleep(1500);
      }
    }

    const responseText = response?.text;

    if (!responseText) {
      throw new Error("Gemini mengembalikan respons kosong");
    }

    const result = JSON.parse(responseText);

    return {
      ...result,
      name: result.food_name,
    };
  } catch (error) {
    console.error("Gemini image analysis failed:", error);
    throw error;
  }
};
