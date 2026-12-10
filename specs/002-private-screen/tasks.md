# 테스트 작업: 비공개 화면과 가짜 응답 한 건

### AC-1

- [ ] T001 Red: `shows the response from the stand-in on the confirmation screen` in `app/src/app/__tests__/connection.test.tsx` (needs: `app/` Next.js/React/Vitest/MSW build & test setup; ref: `.harness/reference/app/src/app/app/discussions/__tests__/discussions.test.tsx`)
- [ ] T002 Guard: `SKEL-01 renders the response through the running screen` in `scripts/screen-acceptance.test.mjs` (ref: `.harness/reference/app/e2e/tests/smoke.spec.ts`)

### AC-2

- [ ] T003 Red: `reports unavailable and invalid responses without exposing the stand-in` in `app/src/app/__tests__/connection.test.tsx` (ref: `.harness/reference/app/src/app/app/discussions/__tests__/discussions.test.tsx`)

### AC-3

> 이후 제거됨: 경로 이름 규칙이 Next 16 정적 자산(`_`로 시작하거나 `%5B…%5D`, `%40`가 든 청크)까지 막아 버튼 등 화면 동작이 멈추고, 새 화면·API마다 허용 목록을 고쳐야 했다. 외부 접근은 Codespaces Private 포트가 막으므로 `proxy.ts`·`screen-access.ts`와 그 테스트를 뺐다. AC-3은 `spec.md`의 현재 문구와 `smoke.spec.ts`의 정적 자산 확인으로 검증한다. 지운 테스트를 가리키던 이 슬라이스의 진행 기록(`.slice-state.json`)도 함께 뺐다: 이 슬라이스는 끝난 기반으로만 남는다.

- [ ] T004 Red: `denies every request except reading the approved screen and safe framework assets` in `app/src/lib/__tests__/screen-access.test.ts` (ref: `.harness/reference/app/src/lib/__tests__/authorization.test.tsx`)
- [ ] T004 Red: `enforces default deny in proxy with 403 and no-store` in `app/src/__tests__/proxy.test.ts` (ref: `.harness/reference/app/src/lib/__tests__/authorization.test.tsx`)
