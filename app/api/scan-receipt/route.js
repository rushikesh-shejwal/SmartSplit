import crypto from "crypto";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const VALID_CATEGORY_IDS = new Set([
  "foodDrink",
  "coffee",
  "groceries",
  "shopping",
  "travel",
  "transportation",
  "housing",
  "entertainment",
  "tickets",
  "utilities",
  "water",
  "education",
  "health",
  "personal",
  "gifts",
  "technology",
  "bills",
  "other",
]);

const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
];

const RECEIPT_PROMPT = `
Inspect this uploaded image and extract expense receipt details as strict JSON.
Return ONLY a JSON object with these exact keys:
{
  "isReceipt": boolean,
  "merchant": string,
  "amount": number,
  "date": string | null,
  "categoryId": string,
  "description": string
}

Rules:
- Set "isReceipt" to true only if the image is a bill, receipt, invoice, or payment screenshot.
- "merchant": store, restaurant, or vendor name (short, clean).
- "amount": final payable total amount as a positive number (no currency symbols).
- "date": receipt date in YYYY-MM-DD format, or null if not clearly visible.
- "categoryId": pick the closest ID from: foodDrink, coffee, groceries, shopping, travel, transportation, housing, entertainment, tickets, utilities, water, education, health, personal, gifts, technology, bills, other.
- "description": short 2-5 word summary like "Domino's Pizza Dinner".
`.trim();

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeDate(rawDate) {
  if (typeof rawDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    const parsed = new Date(`${rawDate}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return rawDate;
    }
  }
  return new Date().toISOString().slice(0, 10);
}

async function extractReceiptWithGemini(apiKey, base64Data, mimeType) {
  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError = null;

  for (const modelName of GEMINI_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
        },
      });

      const result = await model.generateContent([
        RECEIPT_PROMPT,
        {
          inlineData: {
            data: base64Data,
            mimeType,
          },
        },
      ]);

      const rawText = result.response.text().trim();
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();

      return JSON.parse(cleaned);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to scan receipt with Gemini");
}

export async function POST(req) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured in .env" },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { error: "Please select a receipt image to scan." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, or WebP receipt images are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Receipt image must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const imageHash = crypto.createHash("sha256").update(buffer).digest("hex");

    const parsed = await extractReceiptWithGemini(
      apiKey,
      buffer.toString("base64"),
      file.type
    );

    const numericAmount = Number(parsed?.amount);
    if (!parsed?.isReceipt || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json(
        {
          error:
            "Could not detect a valid bill or total amount in this image. Please try a clearer receipt photo.",
        },
        { status: 400 }
      );
    }

    const merchant = String(parsed.merchant || "Unknown Merchant").trim();
    const receiptDate = normalizeDate(parsed.date);
    const categoryId = VALID_CATEGORY_IDS.has(parsed.categoryId)
      ? parsed.categoryId
      : "other";
    const description =
      String(parsed.description || merchant).trim() || "Scanned Receipt";

    const fingerprint = `${normalizeText(merchant) || "merchant"}|${receiptDate}|${numericAmount.toFixed(2)}`;

    return NextResponse.json({
      merchant,
      amount: Number(numericAmount.toFixed(2)),
      date: receiptDate,
      categoryId,
      description,
      fingerprint,
      imageHash,
    });
  } catch (err) {
    console.error("Receipt scan failed:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to scan receipt." },
      { status: 500 }
    );
  }
}
