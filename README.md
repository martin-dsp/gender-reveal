# 🎀 젠더리빌 파티 (Gender Reveal Party)

원격으로 가족과 지인들이 함께 참여할 수 있는 젠더리빌 웹 애플리케이션입니다.

## ✨ 주요 기능

### 👶 젠더리빌 생성
- 남편/아내 이름, 태명, 아기 성별 입력
- 고유한 공유 링크 및 관리 링크 자동 생성 (6자리 nanoid)

### 🎈 인터랙티브 풍선 터뜨리기
- 검은 풍선에 "Boy OR Girl?" 텍스트
- 7번 탭하면 풍선이 점점 금이 가면서 터짐
- 하트 이모지 폭발 효과 💕💗💖
- 성별 공개: "아들입니다!" / "딸입니다!"

### 🤔 성별 예측 기능
- 풍선 터뜨리기 전에 성별 예측
- 예측 결과 저장 (30분 TTL)
- 메시지와 예측 연동 가능

### 💌 축하 메시지
- 성별 공개 후 축하 메시지 작성 가능
- 관리자만 메시지 확인 가능

### 📊 관리자 페이지
- 예측 통계 (아들/딸 예측 수, 정답률)
- 축하 메시지 목록 및 예측 결과 표시
- 익명 예측자 수 표시

### 🔗 링크 공유
- Web Share API 지원 (모바일)
- 일괄 복사 기능
- Open Graph 메타 태그 (카카오톡 미리보기)

## 🛠 기술 스택

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: Supabase PostgreSQL
- **ORM**: Prisma 7
- **ID 생성**: nanoid (6자리)

## 📁 프로젝트 구조

```
src/
├── app/
│   ├── [id]/                    # 공유 링크 페이지 (풍선 터뜨리기)
│   ├── m/[adminId]/             # 관리자 페이지 (메시지 확인)
│   ├── admin/
│   │   ├── create/              # 젠더리빌 생성
│   │   └── find/                # 내 링크 찾기
│   ├── api/
│   │   └── reveals/
│   │       ├── route.ts         # POST: 생성
│   │       ├── find/route.ts    # POST: 링크 찾기
│   │       └── [id]/
│   │           ├── route.ts     # GET: 조회
│   │           ├── messages/    # POST: 메시지 저장
│   │           └── predictions/ # POST: 예측 저장
│   └── page.tsx                 # 랜딩 페이지
├── components/
│   ├── balloon-reveal.tsx       # 풍선 인터랙션 컴포넌트
│   ├── message-form.tsx         # 축하 메시지 폼
│   └── ui/                      # shadcn/ui 컴포넌트
└── lib/
    └── prisma.ts                # Prisma 클라이언트
```

## 🚀 시작하기

### 환경 변수 설정

`.env` 파일 생성:
```env
DATABASE_URL="postgresql://..."      # Supabase Pooler URL
DIRECT_URL="postgresql://..."        # Supabase Direct URL (마이그레이션용)
```

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 데이터베이스 스키마 적용
npx prisma db push

# Prisma 클라이언트 생성
npx prisma generate

# 개발 서버 실행
npm run dev
```

http://localhost:3000 에서 확인

## 🌐 배포 (Vercel)

1. Vercel에 프로젝트 연결
2. 환경 변수 설정 (`DATABASE_URL`, `DIRECT_URL`)
3. 배포 완료!

### 커스텀 도메인 연결

Vercel Dashboard → Settings → Domains에서 서브도메인 추가 후,
DNS에 CNAME 레코드 설정:
```
CNAME  gender-reveal  cname.vercel-dns.com
```

## 📱 URL 구조

| 용도 | URL 형식 | 예시 |
|------|----------|------|
| 공유 링크 | `/{id}` | `/Ax3Kp9` |
| 관리 링크 | `/m/{adminId}` | `/m/Zx9Km2` |
| 생성 페이지 | `/admin/create` | - |
| 링크 찾기 | `/admin/find` | - |

---

Made with 💕 by MartinKim
