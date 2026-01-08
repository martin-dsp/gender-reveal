import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RevealClient } from "./reveal-client";
import { Metadata } from "next";

interface RevealPageProps {
  params: Promise<{ id: string }>;
}

// 동적 메타데이터 생성 (링크 미리보기)
export async function generateMetadata({
  params,
}: RevealPageProps): Promise<Metadata> {
  const { id } = await params;

  const reveal = await prisma.genderReveal.findUnique({
    where: { id },
    select: {
      babyNickname: true,
      husbandName: true,
      wifeName: true,
    },
  });

  if (!reveal) {
    return {
      title: "젠더리빌 파티",
    };
  }

  const title = `🎀 ${reveal.babyNickname}의 젠더리빌 파티 🎀`;
  const description = `${reveal.husbandName} & ${reveal.wifeName} 부부의 아기 성별을 함께 확인해주세요! 👶`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function RevealPage({ params }: RevealPageProps) {
  const { id } = await params;

  const reveal = await prisma.genderReveal.findUnique({
    where: { id },
    select: {
      id: true,
      husbandName: true,
      wifeName: true,
      babyNickname: true,
      gender: true,
    },
  });

  if (!reveal) {
    notFound();
  }

  return (
    <RevealClient
      revealId={reveal.id}
      husbandName={reveal.husbandName}
      wifeName={reveal.wifeName}
      babyNickname={reveal.babyNickname}
      gender={reveal.gender}
    />
  );
}
