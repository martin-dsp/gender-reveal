import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AdminPageProps {
  params: Promise<{ adminId: string }>;
}

export default async function AdminPage({ params }: AdminPageProps) {
  const { adminId } = await params;

  // adminId로 검색 + 예측 데이터 포함
  const reveal = await prisma.genderReveal.findUnique({
    where: { adminId },
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        include: {
          prediction: true, // 메시지에 연결된 예측
        },
      },
      predictions: true, // 모든 예측
    },
  });

  if (!reveal) {
    notFound();
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // 예측 통계 계산
  const boyPredictions = reveal.predictions.filter((p) => p.guess === "BOY");
  const girlPredictions = reveal.predictions.filter((p) => p.guess === "GIRL");
  const totalPredictions = reveal.predictions.length;
  const correctPredictions = reveal.predictions.filter(
    (p) => p.guess === reveal.gender
  );
  const correctRate =
    totalPredictions > 0
      ? Math.round((correctPredictions.length / totalPredictions) * 100)
      : 0;

  // 공유 링크는 id 사용
  const revealUrl = `/${reveal.id}`;
  const isBoy = reveal.gender === "BOY";

  return (
    <main className="min-h-screen min-h-[100dvh] bg-gradient-to-b from-zinc-50 via-white to-zinc-100 py-8 sm:py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              {reveal.husbandName} & {reveal.wifeName}
            </h1>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                isBoy
                  ? "bg-sky-100 text-sky-700"
                  : "bg-pink-100 text-pink-700"
              }`}
            >
              {isBoy ? "👶 아들" : "👶 딸"}
            </span>
          </div>
          <p className="text-gray-600">
            태명: <span className="font-medium">{reveal.babyNickname}</span>
          </p>
          <p className="text-sm text-gray-400 mt-1">
            생성일: {formatDate(reveal.createdAt)}
          </p>
        </header>

        {/* 예측 통계 */}
        {totalPredictions > 0 && (
          <Card className="mb-8">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">📊 예측 현황</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-4 bg-sky-50 rounded-lg">
                  <p className="text-3xl font-bold text-sky-600">
                    {boyPredictions.length}
                  </p>
                  <p className="text-sm text-gray-600">아들 예측</p>
                  <p className="text-xs text-gray-400">
                    ({boyPredictions.filter((p) => p.messageId).length}명 메시지)
                  </p>
                </div>
                <div className="text-center p-4 bg-pink-50 rounded-lg">
                  <p className="text-3xl font-bold text-pink-600">
                    {girlPredictions.length}
                  </p>
                  <p className="text-sm text-gray-600">딸 예측</p>
                  <p className="text-xs text-gray-400">
                    ({girlPredictions.filter((p) => p.messageId).length}명 메시지)
                  </p>
                </div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  정답:{" "}
                  <span className={isBoy ? "text-sky-600" : "text-pink-600"}>
                    {isBoy ? "아들" : "딸"}
                  </span>{" "}
                  → 정답률{" "}
                  <span className="font-bold text-green-600">{correctRate}%</span>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 메시지 목록 */}
        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            💌 축하 메시지
            <span className="text-sm font-normal text-gray-500">
              ({reveal.messages.length}개)
            </span>
          </h2>

          {reveal.messages.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-400">
                  아직 받은 축하 메시지가 없습니다
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  링크를 공유해서 축하 메시지를 받아보세요!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reveal.messages.map((message) => {
                const prediction = message.prediction;
                const isCorrect = prediction?.guess === reveal.gender;

                return (
                  <Card
                    key={message.id}
                    className="hover:shadow-md transition-shadow"
                  >
                    <CardContent className="py-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-800 text-lg">
                            {message.senderName}
                          </span>
                          {prediction && (
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                isCorrect
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {prediction.guess === "BOY" ? "아들" : "딸"} 예측{" "}
                              {isCorrect ? "✓" : "✗"}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-400">
                          {formatDate(message.createdAt)}
                        </span>
                      </div>
                      <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">
                        {message.content}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* 익명 예측자 수 */}
        {reveal.predictions.filter((p) => !p.messageId).length > 0 && (
          <p className="text-center text-sm text-gray-400 mt-6">
            + 익명{" "}
            {reveal.predictions.filter((p) => !p.messageId).length}명이
            예측했습니다
          </p>
        )}

        {/* 공유 링크 */}
        <Card className="mt-8">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">🔗 공유 링크</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <code className="flex-1 p-3 bg-gray-100 rounded-md text-sm break-all">
                {typeof window !== "undefined"
                  ? `${window.location.origin}${revealUrl}`
                  : revealUrl}
              </code>
              <Link href={revealUrl} target="_blank">
                <Button variant="outline">열기</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* 푸터 */}
        <footer className="mt-12 text-center">
          <Link href="/admin/create">
            <Button variant="ghost" className="text-gray-500">
              ← 새 젠더리빌 만들기
            </Button>
          </Link>
          <p className="mt-4 text-xs text-gray-300">
            Made with 💕 by MartinKim
          </p>
        </footer>
      </div>
    </main>
  );
}
