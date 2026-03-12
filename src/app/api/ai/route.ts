import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { generateAiContent } from "@/lib/ai";
import { getErrorMessage } from "@/lib/errors";
import { aiRequestSchema, sanitizeResumeInput } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const payload = aiRequestSchema.parse(await request.json());
    const resume = sanitizeResumeInput(payload.resume);
    const result = await generateAiContent({
      mode: payload.mode,
      resume,
      itemId: payload.itemId,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Invalid AI request payload." }, { status: 400 });
    }

    console.error("Failed to generate AI content", error);
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
