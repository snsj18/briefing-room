# BriefingRoom

뉴스·리포트 문맥을 붙여 넣고, 종목/지수의 **모멘텀·감성·리스크**를 한 화면에 보는 핀테크 분석 데스크입니다.

로그인 없이 로컬에서 바로 쓸 수 있고, Firebase / Supabase / Finnhub / Claude는 **모두 선택**입니다. 키를 넣지 않으면 Mock 데이터로 동작합니다.

## 현재 상태

| 기능 | 실제 연동 |
| --- | --- |
| 기본 브리핑 카드 | Mock (`/api/demo/bundle`) |
| **새로 분석하기** (로그인·클릭 시) | Finnhub 규칙 점수 + Claude 문장(키 있을 때). 실시간 자동 갱신 없음 |
| 포트폴리오 리밸런싱 | Mock (`/api/portfolio/rebalance`) |
| 시세·헤드라인 | Finnhub 키가 있으면 실데이터, 없으면 Mock |
| 분석 히스토리 클라우드 저장 | Firebase 설정 시에만 (익명 Auth + Firestore) |
| 로그인·관심종목 동기화 | Supabase 설정 시에만 |

`ANTHROPIC_API_KEY`는 **「새로 분석하기」를 누를 때만** 호출됩니다. 키가 없으면 점수만 Finnhub 규칙으로 갱신하고 문장은 템플릿입니다.

## 스택

- Next.js 14 (App Router) · TypeScript · Tailwind CSS
- localforage (브라우저 로컬 저장)
- 선택: Firebase Auth/Firestore, Supabase Auth, Finnhub, Anthropic Claude

## 화면

| 경로 | 설명 |
| --- | --- |
| `/` | 분석 입력 + 대시보드 (시그널, 감성, 모멘텀, 근거 하이라이트, 시나리오, 메모, 관심종목) |
| `/portfolio` | 자산 배분 편집 + Mock 리밸런싱 추천 |
| `/login` `/signup` `/account` | Supabase 로그인·계정 (미설정 시 안내만) |
| `/pending` | 가입 후 Claude 사용 승인 대기 |
| `/admin` | `public.role` 이 admin 인 계정만 회원 승인 |

홈은 마지막 열람 → 관심종목 → 최근 분석 → 일일 피처드 순으로 기본 리포트를 고릅니다.

## 시작하기

Node.js 18.17+ 권장.

```bash
npm install
cp .env.example .env.local
npm run dev
```

[http://localhost:3000](http://localhost:3000) 을 엽니다.

`.env.local`은 git에 올리지 마세요. 실제 키는 이 파일에만 넣습니다.

```bash
npm run build   # 프로덕션 빌드
npm run start   # 빌드 결과 실행
npm run lint
```

## 환경 변수

템플릿: [`.env.example`](.env.example). **전부 비워 둬도 앱은 뜹니다.**

| 변수 | 필수 | 용도 | 과금 |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | 아니오 | 「새로 분석하기」요약/Pros·Cons 문장 | **클릭 시** 종량제 |
| `ANTHROPIC_MODEL` | 아니오 | 기본 `claude-sonnet-4-5` | — |
| `NEXT_PUBLIC_FIREBASE_*` | 아니오 | 익명 로그인 + 분석 히스토리 Firestore 저장 | 무료 한도 / 이후 과금 가능 |
| `NEXT_PUBLIC_SUPABASE_URL` | 아니오 | 로그인·회원가입·계정 삭제 | 프로젝트 유지 비용 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 아니오 | 위와 동일 + `watchlist_items` 동기화 | — |
| `ADMIN_EMAIL` | 아니오 | 첫 관리자 이메일. **서버 전용** | — |
| `SUPABASE_SERVICE_ROLE_KEY` | 아니오 | 첫 관리자 자동 승격. **서버 전용, 절대 NEXT_PUBLIC 금지** | — |
| `FINNHUB_API_KEY` | 아니오 | `/api/market/snapshot` 실시세·뉴스. **서버 전용** | 무료 티어 쿼터 |

공개 키(`NEXT_PUBLIC_*`)도 저장소에 커밋하지 않는 것을 권장합니다.

### Finnhub

[finnhub.io](https://finnhub.io/) 무료 키를 `FINNHUB_API_KEY`에 넣으면 대시보드 상단 시세 바가 실데이터를 씁니다. 없으면 Mock 시세/뉴스로 대체됩니다. 지원 티커는 `src/lib/market/finnhub.ts`의 `FINNHUB_SYMBOLS`를 참고하세요.

### Supabase (로그인·관심종목·Claude 승인)

설정하지 않으면 관심종목·포트폴리오·메모는 **브라우저 localforage**에만 남습니다.

로그인 동기화를 쓰려면:

1. Auth를 켜고 URL / anon key를 `.env.local`에 넣습니다.
2. `supabase/migrations/` 의 `watchlist_items`를 적용합니다. Claude 승인은 Table Editor의 `public.role` 만 봅니다 (`user_no` = 로그인 UUID, `approve=true` 또는 `role=admin`). 행이 안 보이면 그 테이블 RLS를 끄세요.
3. 계정 삭제는 DB RPC `delete_own_account`를 사용합니다.

Claude API는 **로그인한 것만으로는 호출되지 않습니다.** 앱은 `public.role` 만 조회합니다. Table Editor에서 해당 유저의 `user_no`에 Auth UUID를 넣고 `approve = true` 또는 `role = admin` 이면 Claude를 쓸 수 있습니다.

행을 넣었는데 사이트가 못 읽으면 Table Editor에서 그 테이블 **RLS를 끄세요.** (정책이 없으면 로그인한 본인도 0행으로 보입니다.)

### Firebase (분석 히스토리)

설정하지 않으면 히스토리는 데모 + 이번 세션 로컬 분석만 보입니다. 쓰면 익명 Auth로 `analyses` 컬렉션에 저장합니다. Auth/Firestore를 실제로 쓰지 않으면 콘솔에서 프로젝트를 중지·삭제하세요.

## 보안·과금

이 프로젝트의 우선순위는 **키 유출과 예상치 못한 청구를 막는 것**입니다.

- 시크릿은 `.env.local`만. `.env.example`에는 빈 값만 둡니다.
- Claude·Finnhub·클라우드를 수업/데모가 끝나면 **키 삭제·로테이션**, 프로젝트 **pause/삭제**를 검토하세요.
- 쓰지 않는 연동은 켜 두지 마세요. 연결될 수 있는 것: Anthropic, Firebase, Supabase.

## 디렉터리

```
src/app/            페이지·API 라우트
src/components/     대시보드, 사이드바, 포트폴리오, 채팅
src/constants/      Mock 리포트·샘플 뉴스
src/lib/            스토어, Finnhub, Firebase/Supabase 클라이언트
src/types/          분석·관심종목·포트폴리오 타입
supabase/migrations 관심종목 + public.role(승인) + RLS
```
