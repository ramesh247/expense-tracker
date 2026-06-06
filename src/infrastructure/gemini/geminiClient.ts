import "server-only";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ExtractedReceipt } from "@/domain/models";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const MAX_FILE_SIZE = 8 * 1024 * 1024;

export function validateReceiptFile(mimeType: string, fileSize: number): void {
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(
      `Unsupported file type: ${mimeType}. Supported: JPG, PNG, WEBP, PDF`
    );
  }
  if (fileSize > MAX_FILE_SIZE) {
    throw new Error(
      `File too large: ${(fileSize / 1024 / 1024).toFixed(1)}MB. Maximum: 8MB`
    );
  }
}

const EXTRACTION_PROMPT = `You are a receipt data extraction assistant. Analyze this receipt image carefully and extract all information.

Return ONLY valid JSON matching this exact schema (use null for any field you cannot confidently determine):
{
  "merchantName": "store name or null",
  "receiptDate": "YYYY-MM-DD or null",
  "subtotal": number or null,
  "tax": number or null,
  "tip": number or null,
  "total": number or null,
  "currency": "USD or null",
  "paymentMethod": "Credit Card / Cash / etc or null",
  "category": "one of: Groceries, Dining, Transportation, Housing, Utilities, Shopping, Entertainment, Healthcare, Education, Travel, Personal Care, Other",
  "items": [
    {
      "name": "item name",
      "quantity": number or null,
      "unitPrice": number or null,
      "totalPrice": number or null,
      "category": "category or null"
    }
  ],
  "notes": "any other relevant notes or null"
}

Extract ALL line items visible on the receipt. Be precise with numeric values.`;

export async function extractReceiptData(
  buffer: Buffer,
  mimeType: string
): Promise<ExtractedReceipt> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const base64Data = buffer.toString("base64");

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: mimeType as "image/jpeg" | "image/png" | "image/webp" | "application/pdf",
              data: base64Data,
            },
          },
          { text: EXTRACTION_PROMPT },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
    },
  });

  const text = result.response.text();

  let parsed: ExtractedReceipt;
  try {
    parsed = JSON.parse(text);
  } catch {
    const match = text.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
    if (match) {
      parsed = JSON.parse(match[1]);
    } else {
      throw new Error("Failed to parse Gemini response as valid JSON");
    }
  }

  if (!parsed.items) parsed.items = [];

  return parsed;
}
