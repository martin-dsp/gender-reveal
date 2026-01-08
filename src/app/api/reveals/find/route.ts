import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const findRevealSchema = z.object({
  husbandName: z.string().min(1),
  wifeName: z.string().min(1),
  babyNickname: z.string().min(1),
  gender: z.enum(["BOY", "GIRL"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = findRevealSchema.parse(body);

    const reveal = await prisma.genderReveal.findUnique({
      where: {
        husbandName_wifeName_babyNickname_gender: {
          husbandName: validated.husbandName,
          wifeName: validated.wifeName,
          babyNickname: validated.babyNickname,
          gender: validated.gender,
        },
      },
      select: {
        id: true,
        adminId: true,
        husbandName: true,
        wifeName: true,
        babyNickname: true,
        gender: true,
        createdAt: true,
      },
    });

    if (!reveal) {
      return NextResponse.json(
        { found: false, message: "일치하는 젠더리빌을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json({ found: true, reveal });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "유효하지 않은 입력입니다", details: error.message },
        { status: 400 }
      );
    }
    console.error("Failed to find reveal:", error);
    return NextResponse.json(
      { error: "검색에 실패했습니다" },
      { status: 500 }
    );
  }
}

