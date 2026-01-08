"use client";

import { useState, useEffect } from "react";
import { BalloonReveal } from "@/components/balloon-reveal";
import { MessageForm } from "@/components/message-form";

interface RevealClientProps {
  revealId: string;
  husbandName: string;
  wifeName: string;
  babyNickname: string;
  gender: "BOY" | "GIRL";
}

export function RevealClient({
  revealId,
  husbandName,
  wifeName,
  babyNickname,
  gender,
}: RevealClientProps) {
  const [hasPredicted, setHasPredicted] = useState(false);
  const [predictionId, setPredictionId] = useState<string | null>(null);
  const [userGuess, setUserGuess] = useState<"BOY" | "GIRL" | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // localStorage에서 기존 예측 확인 (30분 TTL)
  useEffect(() => {
    const storedPrediction = localStorage.getItem(`prediction_${revealId}`);
    if (storedPrediction) {
      const parsed = JSON.parse(storedPrediction);
      const now = Date.now();
      const thirtyMinutes = 30 * 60 * 1000;
      
      // TTL 체크: 30분 지났으면 삭제
      if (parsed.expiresAt && now > parsed.expiresAt) {
        localStorage.removeItem(`prediction_${revealId}`);
      } else {
        setPredictionId(parsed.id);
        setUserGuess(parsed.guess);
        setHasPredicted(true);
      }
    }
  }, [revealId]);

  const handlePrediction = async (guess: "BOY" | "GIRL") => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/reveals/${revealId}/predictions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guess }),
      });

      if (response.ok) {
        const prediction = await response.json();
        // localStorage에 저장 (30분 TTL)
        const thirtyMinutes = 30 * 60 * 1000;
        localStorage.setItem(
          `prediction_${revealId}`,
          JSON.stringify({ 
            id: prediction.id, 
            guess,
            expiresAt: Date.now() + thirtyMinutes 
          })
        );
        setPredictionId(prediction.id);
        setUserGuess(guess);
        setHasPredicted(true);
      }
    } catch (error) {
      console.error("Failed to save prediction:", error);
      // 에러가 나도 진행은 가능하게
      setHasPredicted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBoy = gender === "BOY";
  const bgGradient = hasPredicted
    ? isBoy
      ? "from-sky-50 via-white to-sky-100"
      : "from-pink-50 via-white to-pink-100"
    : "from-purple-50 via-white to-pink-50";

  // 예측 결과 메시지
  const getPredictionResult = () => {
    if (!userGuess) return null;
    const isCorrect = userGuess === gender;
    return isCorrect ? "🎉 맞췄어요!" : "😅 아쉽네요~";
  };

  return (
    <main
      className={`min-h-screen min-h-[100dvh] bg-gradient-to-b ${bgGradient} flex flex-col items-center px-4 py-6 sm:py-8 transition-colors duration-500`}
    >
      {/* 헤더 */}
      <header className="text-center mb-4 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-2">
          🎀 젠더리빌 파티 🎀
        </h1>
        <p className="text-base sm:text-lg text-gray-600">
          <span className="font-medium">{husbandName}</span> &{" "}
          <span className="font-medium">{wifeName}</span> 부부의
        </p>
        <p className="text-lg sm:text-xl text-gray-700 mt-1">
          태명{" "}
          <span className="font-semibold text-purple-600">{babyNickname}</span>
        </p>
      </header>

      {/* 예측 선택 (아직 예측 안 했을 때) */}
      {!hasPredicted ? (
        <section className="flex-1 flex flex-col items-center justify-center -mt-8 w-full max-w-md">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">
              🤔 예측해보세요!
            </h2>
            <p className="text-gray-600">
              {babyNickname}의 성별은 무엇일까요?
            </p>
          </div>

          <div className="flex gap-5 w-full max-w-md px-4">
            <button
              onClick={() => handlePrediction("BOY")}
              disabled={isSubmitting}
              className="flex-1 h-40 sm:h-44 rounded-2xl text-2xl sm:text-3xl font-bold bg-gradient-to-br from-sky-300 via-sky-400 to-blue-400 text-white shadow-lg shadow-sky-200/60 transition-all duration-200 hover:scale-[1.03] hover:shadow-xl active:scale-[0.97] disabled:opacity-50"
            >
              👶 아들
            </button>
            <button
              onClick={() => handlePrediction("GIRL")}
              disabled={isSubmitting}
              className="flex-1 h-40 sm:h-44 rounded-2xl text-2xl sm:text-3xl font-bold bg-gradient-to-br from-pink-300 via-pink-400 to-rose-400 text-white shadow-lg shadow-pink-200/60 transition-all duration-200 hover:scale-[1.03] hover:shadow-xl active:scale-[0.97] disabled:opacity-50"
            >
              👶 딸
            </button>
          </div>

          {isSubmitting && (
            <p className="mt-4 text-gray-500 animate-pulse">저장 중...</p>
          )}
        </section>
      ) : (
        <>
          {/* 풍선 인터랙션 */}
          <section className="flex-1 flex items-center justify-center w-full max-w-lg">
            <BalloonReveal
              gender={gender}
              babyNickname={babyNickname}
              onRevealed={() => setIsRevealed(true)}
            />
          </section>

          {/* 예측 결과 표시 */}
          {isRevealed && userGuess && (
            <div className="text-center mb-4 animate-fade-in">
              <p className="text-sm text-gray-600">
                당신의 예측:{" "}
                <span
                  className={
                    userGuess === "BOY" ? "text-sky-600" : "text-pink-600"
                  }
                >
                  {userGuess === "BOY" ? "아들" : "딸"}
                </span>
              </p>
              <p className="text-base font-medium mt-0.5">{getPredictionResult()}</p>
            </div>
          )}

          {/* 축하 메시지 폼 */}
          {isRevealed && (
            <section className="w-full max-w-md mt-4 mb-8 animate-fade-in">
              <MessageForm revealId={revealId} predictionId={predictionId} />
            </section>
          )}
        </>
      )}

      {/* 푸터 */}
      <footer className="text-center text-sm text-gray-400 mt-auto pt-8">
        <p>축하해주셔서 감사합니다 💕</p>
        <p className="mt-1 text-xs">Made with 💕 by MartinKim</p>
      </footer>
    </main>
  );
}
