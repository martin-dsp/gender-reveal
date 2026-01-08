import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createMessageSchema = z.object({
  senderName: z.string().min(1, "보내는 분 성함을 입력해주세요"),
  content: z.string().min(1, "축하 메시지를 입력해주세요"),
  predictionId: z.string().optional(), // 예측 ID (선택)
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validated = createMessageSchema.parse(body);

    // 해당 reveal이 존재하는지 확인
    const reveal = await prisma.genderReveal.findUnique({
      where: { id },
    });

    if (!reveal) {
      return NextResponse.json(
        { error: "젠더리빌을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // 메시지 생성
    const message = await prisma.message.create({
      data: {
        revealId: id,
        senderName: validated.senderName,
        content: validated.content,
      },
    });

    // 예측 ID가 있으면 연결
    if (validated.predictionId) {
      await prisma.prediction.update({
        where: { id: validated.predictionId },
        data: { messageId: message.id },
      });
    }

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "유효하지 않은 입력입니다", details: error.message },
        { status: 400 }
      );
    }
    console.error("Failed to create message:", error);
    return NextResponse.json(
      { error: "메시지 저장에 실패했습니다" },
      { status: 500 }
    );
  }
}
