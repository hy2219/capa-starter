# 테스트 작업: 비공개 화면과 가짜 응답 한 건

### AC-1

- [ ] T001 Red: `shows the response from the stand-in on the confirmation screen` in `app/src/app/__tests__/connection.test.tsx` (needs: `app/` Next.js/React/Vitest/MSW build & test setup; ref: `.harness/reference/app/src/app/app/discussions/__tests__/discussions.test.tsx`)
- [ ] T002 Guard: `SKEL-01 renders the response through the running screen` in `scripts/screen-acceptance.test.mjs` (ref: `.harness/reference/app/e2e/tests/smoke.spec.ts`)

### AC-2

- [ ] T003 Red: `reports unavailable and invalid responses without exposing the stand-in` in `app/src/app/__tests__/connection.test.tsx` (ref: `.harness/reference/app/src/app/app/discussions/__tests__/discussions.test.tsx`)

### AC-3

- [ ] T004 Red: `denies every request except reading the approved screen and safe framework assets` in `app/src/lib/__tests__/screen-access.test.ts` (ref: `.harness/reference/app/src/lib/__tests__/authorization.test.tsx`)
- [ ] T004 Red: `enforces default deny in proxy with 403 and no-store` in `app/src/__tests__/proxy.test.ts` (ref: `.harness/reference/app/src/lib/__tests__/authorization.test.tsx`)
