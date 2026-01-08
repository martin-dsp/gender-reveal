"use client";

import { useState, useCallback, useRef, useMemo } from "react";

interface BalloonRevealProps {
  gender: "BOY" | "GIRL";
  babyNickname: string;
  onRevealed?: () => void;
  tapsToReveal?: number;
}

interface Heart {
  id: number;
  x: number;
  y: number;
  size: number;
  angle: number;
}

interface Crack {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  type: number; // 금 유형 (0-3)
}

export function BalloonReveal({
  gender,
  babyNickname,
  onRevealed,
  tapsToReveal = 7,
}: BalloonRevealProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isPopping, setIsPopping] = useState(false);
  const [isDarkening, setIsDarkening] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [hearts, setHearts] = useState<Heart[]>([]);
  const [cracks, setCracks] = useState<Crack[]>([]);
  const heartIdRef = useRef(0);
  const crackIdRef = useRef(0);

  const isBoy = gender === "BOY";
  const resultColor = isBoy ? "#60a5fa" : "#f472b6";
  const resultText = isBoy ? "아들입니다!" : "딸입니다!";

  const balloonGradient = "from-zinc-800 via-zinc-900 to-black";
  const scaleProgress = 1 + (tapCount / tapsToReveal) * 0.3;

  // 금 SVG 패턴들
  const crackPatterns = useMemo(() => [
    // 패턴 1: Y자형 갈라짐
    `M 0 0 L 10 15 L 5 30 M 10 15 L 20 25`,
    // 패턴 2: 번개 모양
    `M 0 0 L 8 12 L 3 12 L 12 28`,
    // 패턴 3: 갈래 갈라짐
    `M 0 0 L 15 20 M 8 10 L 0 25 M 8 10 L 18 15`,
    // 패턴 4: 거미줄 형
    `M 0 0 L 12 18 L 8 35 M 12 18 L 25 22 M 12 18 L 20 8`,
  ], []);

  // 하트 생성 함수
  const spawnHearts = useCallback(() => {
    const newHearts: Heart[] = [];
    const heartCount = 8 + Math.floor(Math.random() * 5);

    for (let i = 0; i < heartCount; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      newHearts.push({
        id: heartIdRef.current++,
        x: side * (60 + Math.random() * 80),
        y: Math.random() * 100 - 80,
        size: 20 + Math.random() * 20,
        angle: Math.random() * 40 - 20,
      });
    }

    setHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setHearts((prev) =>
        prev.filter((h) => !newHearts.find((nh) => nh.id === h.id))
      );
    }, 1200);
  }, []);

  // 금 추가 함수
  const addCrack = useCallback(() => {
    const newCrack: Crack = {
      id: crackIdRef.current++,
      // 풍선 전체에 랜덤 위치 (중앙에서 약간 벗어나게)
      x: 20 + Math.random() * 60, // 20% ~ 80%
      y: 15 + Math.random() * 60, // 15% ~ 75%
      rotation: Math.random() * 360,
      scale: 0.8 + Math.random() * 0.6, // 0.8 ~ 1.4
      type: Math.floor(Math.random() * 4),
    };
    setCracks((prev) => [...prev, newCrack]);
  }, []);

  const handleTap = useCallback(() => {
    if (isRevealed || isPopping || isDarkening) return;

    const newTapCount = tapCount + 1;
    setTapCount(newTapCount);

    // 흔들림 효과
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 300);

    // 하트 생성!
    spawnHearts();

    // 금 추가! (매 탭마다)
    addCrack();
    // 후반부에는 금 2개씩 추가
    if (newTapCount > tapsToReveal * 0.6) {
      addCrack();
    }

    // 마지막 클릭
    if (newTapCount >= tapsToReveal) {
      setIsDarkening(true);

      setTimeout(() => {
        setIsPopping(true);
        // 팝! 하면서 하트 대폭발
        spawnHearts();
        spawnHearts();
        spawnHearts();
      }, 600);

      setTimeout(() => {
        setIsRevealed(true);
        // 결과 나올 때 하트 한번 더!
        spawnHearts();
        spawnHearts();
        onRevealed?.();
      }, 1200);
    }
  }, [isRevealed, isPopping, isDarkening, tapCount, tapsToReveal, onRevealed, spawnHearts, addCrack]);


  // 금 진행도 (0 ~ 1)
  const crackProgress = tapCount / tapsToReveal;

  return (
    <div className="relative flex flex-col items-center justify-center py-12">
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          20% { transform: translateX(-8px) rotate(-5deg); }
          40% { transform: translateX(8px) rotate(5deg); }
          60% { transform: translateX(-6px) rotate(-3deg); }
          80% { transform: translateX(6px) rotate(3deg); }
        }

        @keyframes pop {
          0% { transform: scale(1); opacity: 1; }
          30% { transform: scale(1.8); }
          100% { transform: scale(0); opacity: 0; }
        }

        @keyframes particle-burst {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) rotate(var(--angle)) translateX(0);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) rotate(var(--angle)) translateX(var(--distance));
          }
        }

        @keyframes result-appear {
          0% { opacity: 0; transform: scale(0.3); }
          50% { transform: scale(1.15); }
          70% { transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }

        @keyframes heart-float {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0) rotate(var(--angle));
          }
          15% {
            opacity: 1;
            transform: translate(calc(var(--x) * 0.5), calc(var(--y) * 0.2)) scale(1.3) rotate(var(--angle));
          }
          100% {
            opacity: 0;
            transform: translate(var(--x), var(--y)) scale(0.6) rotate(calc(var(--angle) + 30deg));
          }
        }

        @keyframes darken {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }

        @keyframes flash {
          0% { opacity: 0; }
          50% { opacity: 1; }
          100% { opacity: 0; }
        }

        @keyframes crack-appear {
          0% {
            opacity: 0;
            stroke-dashoffset: 100;
          }
          100% {
            opacity: 1;
            stroke-dashoffset: 0;
          }
        }

        @keyframes crack-glow {
          0%, 100% { filter: drop-shadow(0 0 2px rgba(255,255,255,0.5)); }
          50% { filter: drop-shadow(0 0 6px rgba(255,255,255,0.8)); }
        }
      `}</style>

      {/* 어두워지는 오버레이 */}
      {isDarkening && !isRevealed && (
        <div
          className="fixed inset-0 bg-black z-40 pointer-events-none"
          style={{
            animation: "darken 0.5s ease-out forwards",
            opacity: 0.85,
          }}
        />
      )}

      {/* 하트 */}
      <div className="absolute inset-0 overflow-visible pointer-events-none flex items-center justify-center z-30">
        {hearts.map((heart) => {
          const heartEmojis = ["💕", "💗", "💖", "❤️", "💓", "✨", "💫"];
          const emoji = heartEmojis[heart.id % heartEmojis.length];
          return (
            <span
              key={heart.id}
              className="absolute"
              style={{
                fontSize: heart.size,
                animation: "heart-float 1.2s ease-out forwards",
                // @ts-expect-error CSS custom properties
                "--x": `${heart.x}px`,
                "--y": `${heart.y}px`,
                "--angle": `${heart.angle}deg`,
              }}
            >
              {emoji}
            </span>
          );
        })}
      </div>

      {/* 풍선 또는 결과 */}
      {!isRevealed ? (
        <button
          onClick={handleTap}
          className="relative group focus:outline-none cursor-pointer z-20"
          style={{
            animation: isPopping
              ? "pop 0.5s ease-out forwards"
              : isShaking
              ? "shake 0.3s ease-in-out"
              : undefined,
          }}
          disabled={isPopping || isDarkening}
        >
          {/* 풍선 본체 */}
          <div
            className={`relative w-40 h-52 sm:w-48 sm:h-60 md:w-56 md:h-72 bg-gradient-to-br ${balloonGradient} rounded-full shadow-2xl transition-all duration-300 overflow-hidden`}
            style={{
              animation:
                !isPopping && !isShaking && !isDarkening
                  ? "float 3s ease-in-out infinite"
                  : "none",
              borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
              transform: `scale(${scaleProgress})`,
              boxShadow:
                tapCount > 0
                  ? `0 0 ${20 + tapCount * 8}px rgba(255, 255, 255, 0.4)`
                  : "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
            }}
          >
            {/* 하이라이트 */}
            <div className="absolute top-6 left-8 w-12 h-16 bg-white/40 rounded-full blur-md" />
            <div className="absolute top-4 left-6 w-4 h-6 bg-white/60 rounded-full" />

            {/* 금 (크랙) 오버레이 */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 130"
              preserveAspectRatio="none"
            >
              {cracks.map((crack) => (
                <g
                  key={crack.id}
                  transform={`translate(${crack.x}, ${crack.y}) rotate(${crack.rotation}) scale(${crack.scale})`}
                >
                  <path
                    d={crackPatterns[crack.type]}
                    fill="none"
                    stroke="rgba(255,255,255,0.9)"
                    strokeWidth={1.5 + crackProgress}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      strokeDasharray: 100,
                      animation: "crack-appear 0.3s ease-out forwards, crack-glow 1.5s ease-in-out infinite",
                      filter: `drop-shadow(0 0 ${2 + crackProgress * 4}px rgba(255,255,255,0.7))`,
                    }}
                  />
                </g>
              ))}
            </svg>

            {/* 위험도 표시 - 금이 많으면 빨간 빛 */}
            {crackProgress > 0.5 && (
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background: `radial-gradient(circle, transparent 30%, rgba(255,100,100,${(crackProgress - 0.5) * 0.3}) 100%)`,
                  borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
                }}
              />
            )}

            {/* Boy OR Girl? */}
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="text-center select-none px-2 sm:px-4">
                <span className="text-xl sm:text-2xl md:text-3xl font-bold drop-shadow-lg">
                  <span className="text-sky-400">Boy</span>
                  <span className="text-white"> OR </span>
                  <span className="text-pink-400">Girl</span>
                  <span className="text-white">?</span>
                </span>
              </div>
            </div>
          </div>

          {/* 풍선 꼭지 */}
          <div
            className={`absolute -bottom-3 left-1/2 w-4 h-4 bg-gradient-to-br ${balloonGradient} rotate-45`}
            style={{
              transform: `translateX(-50%) scale(${scaleProgress}) rotate(45deg)`,
            }}
          />

          {/* 풍선 끈 */}
          <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-0.5 h-12 bg-gray-400" />

          {/* 클릭 안내 - 금이 생기면 안내 문구도 변경 */}
          <p className="absolute -bottom-24 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm text-gray-500">
            {tapCount === 0 ? (
              <span className="animate-pulse">풍선을 두드려주세요! 🎈</span>
            ) : crackProgress < 0.5 ? (
              <span className="font-medium">금이 가고 있어요... 💥</span>
            ) : (
              <span className="font-medium text-orange-500">곧 터질 것 같아요! 🫣</span>
            )}
          </p>
        </button>
      ) : (
        <div
          className="flex flex-col items-center gap-4 sm:gap-6 px-4 z-20"
          style={{
            animation: "result-appear 1s ease-out forwards",
          }}
        >
          <h2
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-center"
            style={{
              color: resultColor,
              textShadow: `0 0 60px ${resultColor}80, 0 0 120px ${resultColor}40`,
            }}
          >
            {resultText}
          </h2>

          <p className="text-lg sm:text-xl md:text-2xl text-gray-600 text-center">
            <span className="font-medium" style={{ color: resultColor }}>
              {babyNickname}
            </span>
            의 성별이 공개되었습니다!
          </p>

          <div className="text-5xl sm:text-6xl mt-2 sm:mt-4">{isBoy ? "👶💙" : "👶💗"}</div>
        </div>
      )}
    </div>
  );
}
