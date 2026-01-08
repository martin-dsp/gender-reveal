import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen min-h-[100dvh] bg-gradient-to-b from-pink-50 via-purple-50 to-sky-50 flex flex-col items-center justify-center px-4 py-8">
      <div className="text-center max-w-lg w-full">
        {/* 헤더 */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-sky-500 bg-clip-text text-transparent mb-3 sm:mb-4">
            🎀 젠더리빌
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 leading-relaxed">
            멀리 있는 가족과 지인도 함께하는
            <br />
            특별한 성별 공개 파티
          </p>
        </div>

        {/* 설명 */}
        <div className="mb-8 sm:mb-10 space-y-2 sm:space-y-3 text-sm sm:text-base text-gray-500">
          <p>🎈 풍선을 터뜨려 아기 성별을 확인하세요</p>
          <p>💌 축하 메시지를 남기고 기쁨을 나누세요</p>
          <p>🌍 어디서든 함께할 수 있어요</p>
        </div>

        {/* CTA 버튼 */}
        <div className="flex flex-col gap-3">
          <Link href="/admin/create">
            <Button size="lg" className="w-full text-lg py-6">
              젠더리빌 만들기 →
            </Button>
          </Link>
          <Link href="/admin/find">
            <Button size="lg" variant="outline" className="w-full">
              🔍 내 링크 찾기
            </Button>
          </Link>
        </div>
      </div>

      {/* 푸터 */}
      <footer className="absolute bottom-4 text-sm text-gray-400">
        Made with 💕 by MartinKim
      </footer>
    </main>
  );
}
