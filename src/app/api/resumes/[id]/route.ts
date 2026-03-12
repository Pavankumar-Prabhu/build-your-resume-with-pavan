import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";
import { getDatabaseErrorMessage } from "@/lib/errors";
import { ResumeModel } from "@/lib/models/resume";
import { sanitizeResumeInput, serializeResume } from "@/lib/validation";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const resume = await ResumeModel.findById(id).lean();

    if (!resume) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 });
    }

    return NextResponse.json({ resume: serializeResume(resume) });
  } catch (error) {
    console.error("Failed to fetch resume", error);

    return NextResponse.json(
      {
        error: getDatabaseErrorMessage(error),
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const input = sanitizeResumeInput(await request.json());
    const updated = await ResumeModel.findByIdAndUpdate(id, input, {
      new: true,
      lean: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 });
    }

    return NextResponse.json({ resume: serializeResume(updated) });
  } catch (error) {
    console.error("Failed to update resume", error);

    return NextResponse.json(
      {
        error: getDatabaseErrorMessage(error),
      },
      { status: 500 },
    );
  }
}
