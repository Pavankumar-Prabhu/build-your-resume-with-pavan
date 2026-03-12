import { NextResponse } from "next/server";

import { createStarterResume } from "@/lib/default-resume";
import { connectToDatabase } from "@/lib/db";
import { getDatabaseErrorMessage } from "@/lib/errors";
import { ResumeModel } from "@/lib/models/resume";
import { serializeResume } from "@/lib/validation";

export async function GET() {
  try {
    await connectToDatabase();
    const resumes = await ResumeModel.find().sort({ updatedAt: -1 }).lean();

    return NextResponse.json({
      resumes: resumes.map((resume) => serializeResume(resume)),
    });
  } catch (error) {
    console.error("Failed to load resumes", error);

    return NextResponse.json(
      {
        error: getDatabaseErrorMessage(error),
      },
      { status: 500 },
    );
  }
}

export async function POST() {
  try {
    await connectToDatabase();
    const created = await ResumeModel.create(createStarterResume());

    return NextResponse.json(
      {
        resume: serializeResume(created.toObject()),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create resume", error);

    return NextResponse.json(
      {
        error: getDatabaseErrorMessage(error),
      },
      { status: 500 },
    );
  }
}
