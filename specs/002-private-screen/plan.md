# 구현 계획: 비공개 화면과 가짜 응답 한 건

## 요약

현행 안정 버전 Next.js(App Router)·React·Vitest·MSW로 최소 비공개 확인 화면(`/`) 하나를 만든다. 브라우저에서 시험용 서버로 직접 요청하지 않고, Next.js 서버가 루프백(`127.0.0.1:3101`)으로 고정된 읽기 요청 한 건(`GET /connection`)을 보내 검증한 결과만 화면에 표시한다. 대시보드, CSV, 저장소, 로그인 기능은 넣지 않는다.

## Codebase analysis

- `justfile`(001 공통 기반):
  - `install`, `lint`, `format`, `test-app`, `test-one`, `up`, `down`이 `app/package.json`의 스크립트(`lint`, `check-types`, `test`, `mock:start`, `mock:stop`, `dev`)와 `app/yarn.lock`을 기대한다. `test` 스크립트는 `vitest`로 두어 `just test-app`의 `yarn --cwd app --silent test --run`이 1회 실행되도록 맞춘다.
  - `accept`는 `app/playwright.config.ts`가 없는 이번 슬라이스 동안 `node --test scripts/screen-acceptance.test.mjs`를 실행한다. 따라서 `scripts/screen-acceptance.test.mjs`는 자체적으로 시험용 서버와 화면 서버를 띄워 확인한 뒤 정리하는 독립 HTTP 인수 테스트로 작성한다.
  - 현재 `just demo`는 `yarn --cwd app --silent dev --port 3000`을 포그라운드로 실행한다. `.harness/config.yml`의 `commands.demo` 규약에 맞춰 `justfile`을 수정해 `just demo`가 시험용 서버(`just up`)와 비공개 화면(포트 3000)만 PID 파일과 준비 확인(readiness probe)으로 백그라운드 실행하고, 3000번 비공개 포트 접속 안내만 출력하며(3101 미전달, 인증값·URL 미출력), `just down`이 두 프로세스를 모두 정리하도록 한다.
- `.devcontainer/devcontainer.json`:
  - 현재 `forwardPorts`와 `portsAttributes`에 있는 `8080`을 제거하고 `forwardPorts`에는 `3000`(Private, label `"app"`)만 남긴다.
  - `portsAttributes`에 `"3101": { "label": "local stand-in (unforwarded)", "onAutoForward": "ignore" }`를 명시해 루프백 시험용 서버가 자동 전달되지 않도록 고정한다.
- `.harness/config.yml` 및 `.harness/code-rules.json`:
  - `app/src/app/**/__tests__/**`는 통합 테스트, `app/src/lib/__tests__/**`와 `app/src/__tests__/**`는 단위 테스트로 집계되어 `unit >= integration >= e2e`를 충족한다.
  - `app/src/testing/**`와 `app/mock-server.ts`는 `test_support`로 분류되어 변이 검사 대상에서 제외되고 제품 코드가 import하지 않는다.

## Examples to mirror

참고 저장소 고정본(`hy2219/demo-reference@v0.0.1`, `.harness/reference/`):

| 영역 | 참고 파일 | 이번 슬라이스 배치 및 차이 |
| --- | --- | --- |
| `app-build` | `.harness/reference/app/package.json`, `tsconfig.json`, `next.config.mjs`, `vitest.config.ts`, `stryker.config.json`, `.eslintrc.cjs` | 현행 안정 버전(Next.js 16 / React 19 / Vitest / MSW / Zod / ESLint flat config `app/eslint.config.mjs`)으로 구성. 불필요한 UI·폼·DB·Storybook·Playwright 의존성은 제외 |
| `configuration` | `.harness/reference/app/src/config/env.ts`, `.harness/reference/app/.env.example` | 서버 전용 `STANDIN_API_URL`(기본 `http://127.0.0.1:3101`)만 Zod로 검증. `NEXT_PUBLIC_*` 변수는 두지 않아 브라우저에 노출되지 않음 |
| `routing` | `.harness/reference/app/src/app/layout.tsx`, `not-found.tsx`, `app/discussions/page.tsx`, `app/discussions/_components/discussions.tsx` | `app/src/app/layout.tsx`, `app/src/app/page.tsx`(동적 Server Component, 서버에서 `getConnection()` 호출 후 결과만 전달), `app/src/app/_components/connection-screen.tsx`(순수 표시 컴포넌트) |
| `api-layer` | `.harness/reference/app/src/features/discussions/api/get-discussions.ts`, `.harness/reference/app/src/types/api.ts` | `app/src/features/connection/api/get-connection.ts` 한 파일로 서버 전용 `GET /connection` 요청과 Zod 검증(`{ message: string }`)을 수행. 실패 시 내부 상세를 숨기고 `{ ok: false }` 반환 |
| `local-standins` | `.harness/reference/app/mock-server.ts`, `src/testing/mocks/server.ts`, `src/testing/mocks/handlers/index.ts`, `handlers/discussions.ts` | `app/src/testing/mocks/handlers/connection.ts`, `handlers/index.ts`, `server.ts`, `app/mock-server.ts`. 같은 MSW 핸들러를 Vitest와 HTTP 서버가 공유하되 `@mswjs/data`·CORS 없이 `127.0.0.1:3101` 루프백 전용으로 고정 |
| `app-tests` | `.harness/reference/app/src/testing/setup-tests.ts`, `app/discussions/__tests__/discussions.test.tsx`, `src/lib/__tests__/authorization.test.tsx` | `app/src/testing/setup-tests.ts`(MSW `onUnhandledRequest: 'error'`), `app/src/app/__tests__/connection.test.tsx`(화면 통합 테스트), `app/src/lib/__tests__/screen-access.test.ts` 및 `app/src/__tests__/proxy.test.ts`(기본 거부 규칙·프록시 단위 테스트) |

## 도메인 모델

업무 컨텍스트 없음. 임시 확인 응답은 `{ message: string }` 한 건이며 저장·수정·동시 쓰기가 없다.

## 기본 거부 경로 구조 (`proxy.ts`)

> 이후 제거됨: 경로 이름 규칙이 Next 16 정적 자산(`_`로 시작하거나 `%5B…%5D`, `%40`가 든 청크)까지 막아 버튼 등 화면 동작이 멈추고, 새 화면·API마다 허용 목록을 고쳐야 했다. 외부 접근은 Codespaces Private 포트가 막으므로 `proxy.ts`·`screen-access.ts`와 그 테스트를 뺐다. AC-3은 `spec.md`의 현재 문구와 `smoke.spec.ts`의 정적 자산 확인으로 검증한다. 지운 테스트를 가리키던 이 슬라이스의 진행 기록(`.slice-state.json`)도 함께 뺐다: 이 슬라이스는 끝난 기반으로만 남는다.

현행 Next.js 규약에 따라 `app/src/proxy.ts`를 사용한다. 판단 로직은 순수 함수 `app/src/lib/screen-access.ts`에 두고 `app/src/proxy.ts`가 모든 요청을 위임한다.

- **허용 메서드**: `GET`, `HEAD`만 허용. `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` 등 모든 쓰기·기타 메서드는 경로와 무관하게 `403`(`Cache-Control: no-store`)으로 거부.
- **허용 경로**:
  1. 정확히 `/` (확인 화면)
  2. 페이지 렌더링에 필요한 읽기 전용 프레임워크 정적 자산 `/_next/static/*` (정규화 후 `..` 또는 인코딩 우회 없는 단일 세그먼트 경로만 허용)
- **기본 거부**: 위 두 항목을 제외한 모든 경로(`/_next/image`, `/_next/data`, `/api/*`, `/connection`, 임의 경로 등)는 `403`(`Cache-Control: no-store`)으로 거부한다.
- **시험용 서버(`app/mock-server.ts`)**: `127.0.0.1:3101`에만 바인딩하고 `GET /connection`(및 준비 확인용 `HEAD /connection`) 외의 모든 경로와 메서드는 거부한다.

## 인수 조건별 단계적 테스트 전략

서버가 아직 없는 Red 단계에서 실행 서버를 띄우지 않도록 단계적으로 검증한다.

| 순서 | Task | AC | 검증 파일·종류 | 예상 동작 |
| --- | --- | --- | --- | --- |
| 1 | `T001 Red` | AC-1 | `app/src/app/__tests__/connection.test.tsx` (Vitest 화면 통합 테스트, MSW 핸들러 사용) | Red: 확인 화면이 “시험용 연결 확인”과 “시험용 응답입니다.”를 표시하지 않음. Green에서 앱·서버 요청·화면·`mock-server.ts`·`justfile`·`.devcontainer` 구성 |
| 2 | `T002 Guard` | AC-1 | `scripts/screen-acceptance.test.mjs` (독립 HTTP 인수 테스트, `SKEL-01` 제목 포함) | `T001` 이후 실행 가능한 서버와 시험용 서버가 존재하므로 즉시 통과(Guard)하며 9단계 `just accept`의 `SKEL-01` 요구를 충족 |
| 3 | `T003 Red` | AC-2 | `app/src/app/__tests__/connection.test.tsx` (Vitest 화면 통합 테스트) | Red: 시험용 서버 무응답·오류 상태·잘못된 형식에 대해 정확한 실패 안내 문구와 주소 비노출을 검증 |
| 4 | `T004 Red` | AC-3 | `app/src/lib/__tests__/screen-access.test.ts`, `app/src/__tests__/proxy.test.ts` (단위 테스트) | Red: 허용 경로(`/`·안전한 `/_next/static/*`) 및 `GET`/`HEAD` 외 모든 요청과 `proxy.ts` 응답이 `403` 기본 거부되지 않음 |

## 비공개 접근 실증 절차 (런타임 증거)

자동 로컬 테스트 외에 Codespaces 포트 `3000`(Private)에서 다음을 실제로 확인한다.
- 포트 목록에서 `3000`만 Private 전달 상태이고 `3101`은 전달 목록에 없음을 확인한다.
- **소유자(owner) 프로브**: 인증된 소유자 세션으로 전달된 `3000` 포트에 `GET /` 요청 시 `200`과 확인 문구가 반환되고, 비허용 경로·메서드는 `403`으로 거부됨을 확인한다.
- **익명(anonymous) 프로브**: 인증·쿠키 없는 요청으로 동일 `3000` 포트에 접근 시 응답 내용에 도달하지 못하고 차단됨을 확인한다.
- **민감정보 금지**: 전달 URL, 쿠키, 토큰, 인증 헤더 등 어떤 자격 증명도 PR 본문·문서·로그·증거에 절대 기록하지 않는다(상태 코드와 결과 요약만 기록).

## UI와 문서

제목(“시험용 연결 확인”)과 결과 문장 한 줄만 표시한다. 대화형 공용 구성요소나 Storybook은 두지 않는다. 10단계에서 `docs/ARCHITECTURE.md`(본보기 갱신), `docs/FEATURE_MAP.md`(`SKEL-01`), `docs/VERSIONS.md`(사용 버전)를 구현 기준으로 갱신한다.

## Human gates

Q-004에서 승인된 범위 내의 게이트만 사용한다: `**/package.json`, `**/yarn.lock`, `**/tsconfig.json`, `**/eslint.config.*`, `**/next.config.*`, `**/.env.example`. Q-004에 없는 게이트 패턴은 추가하지 않는다.
