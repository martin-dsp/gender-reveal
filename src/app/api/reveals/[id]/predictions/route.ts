import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createPredictionSchema = z.object({
  guess: z.enum(["BOY", "GIRL"]),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: revealId } = await params;
    const body = await request.json();
    const validated = createPredictionSchema.parse(body);

    // 해당 reveal이 존재하는지 확인
    const reveal = await prisma.genderReveal.findUnique({
      where: { id: revealId },
    });

    if (!reveal) {
      return NextResponse.json(
        { error: "젠더리빌을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    const prediction = await prisma.prediction.create({
      data: {
        revealId,
        guess: validated.guess,
      },
    });

    return NextResponse.json(prediction, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "유효하지 않은 입력입니다", details: error.message },
        { status: 400 }
      );
    }
    console.error("Failed to create prediction:", error);
    return NextResponse.json(
      { error: "예측 저장에 실패했습니다" },
      { status: 500 }
    );
  }
}

