import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { nanoid } from "nanoid";

const createRevealSchema = z.object({
  husbandName: z.string().min(1, "남편 이름을 입력해주세요"),
  wifeName: z.string().min(1, "아내 이름을 입력해주세요"),
  babyNickname: z.string().min(1, "태명을 입력해주세요"),
  gender: z.enum(["BOY", "GIRL"]),
});

// 6자리 고유 ID 생성 (충돌 시 재시도)
async function generateUniqueId(excludeIds: string[] = []): Promise<string> {
  const maxRetries = 10;
  for (let i = 0; i < maxRetries; i++) {
    const id = nanoid(6);
    // 이미 사용된 ID 제외
    if (excludeIds.includes(id)) continue;
    // DB에서 id 또는 adminId로 사용 중인지 확인
    const existingById = await prisma.genderReveal.findUnique({ where: { id } });
    const existingByAdminId = await prisma.genderReveal.findUnique({ where: { adminId: id } });
    if (!existingById && !existingByAdminId) return id;
  }
  // 매우 드문 경우: 8자리로 폴백
  return nanoid(8);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = createRevealSchema.parse(body);

    // 공유용 ID 생성
    const id = await generateUniqueId();
    // 관리용 ID 생성 (공유용과 겹치지 않게)
    const adminId = await generateUniqueId([id]);

    const reveal = await prisma.genderReveal.create({
      data: {
        id,
        adminId,
        ...validated,
      },
    });

    return NextResponse.json(reveal, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "유효하지 않은 입력입니다", details: error.message },
        { status: 400 }
      );
    }
    console.error("Failed to create reveal:", error);
    return NextResponse.json(
      { error: "젠더리빌 생성에 실패했습니다" },
      { status: 500 }
    );
  }
}
