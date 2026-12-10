# 기능 지도

사용자가 할 수 있는 모든 일을 사용자의 말로 적고, 어떻게 들어가는지와 어떻게 검증하는지를 함께 적습니다. 에이전트는 이 표를 보고 앱을 조작합니다.
화면 문구는 테스트가 확인하는 문구 그대로 적습니다. 앱 테스트 경로는 `app/` 기준이며 루트 실행 가드는 `scripts/` 경로로 적습니다.

| ID | 기능 | 진입점 | 사전 조건 | 단계 | 기대하는 증거 | 검사 |
| --- | --- | --- | --- | --- | --- | --- |
| SKEL-01 | 비공개 확인 화면에서 시험용 가짜 응답 한 건 보기 | Codespaces Ports 탭의 포트 `3000` (Private, `/`) | `just demo`로 시험용 서버(`127.0.0.1:3101`, 미전달)와 비공개 화면(`127.0.0.1:3000`) 실행 | Ports 탭에서 포트 `3000`으로 `/`를 엶. 시험용 서버를 중지한 상태에서 `/`를 다시 엶. 허용되지 않은 경로(`/connection`, `/other`)나 쓰기 메서드(`POST /`)로 요청함. | 정상 시 `/`에 머무르며 "시험용 연결 확인"과 "시험용 응답입니다."가 보임. 시험용 서버 중지·오류·잘못된 형식 시 "시험용 연결 확인"과 "시험용 응답을 불러올 수 없습니다. 잠시 후 다시 열어 주세요."가 보이고 시험용 서버 주소나 내부 오류는 표시되지 않음. 비허용 경로(`/connection`, `/other`)와 `POST /`는 `403`(`Cache-Control: no-store`)으로 거부됨. | `src/app/__tests__/connection.test.tsx`, `src/lib/__tests__/screen-access.test.ts`, `src/__tests__/proxy.test.ts`, `scripts/screen-acceptance.test.mjs` (`just test`), `e2e/tests/smoke.spec.ts` (`just accept`) |

## 인수 조건과 검증 연결

| AC | 내용 | 자동 검사 |
| --- | --- | --- |
| AC-1 | 소유자가 `/`를 열면 시험용 서버(`127.0.0.1:3101`) 응답을 받아 "시험용 연결 확인"과 "시험용 응답입니다."를 표시 | `src/app/__tests__/connection.test.tsx` (`shows the response from the stand-in on the confirmation screen`), `scripts/screen-acceptance.test.mjs` (`SKEL-01 renders the response through the running screen`, `just test` 실제 HTTP 가드), `e2e/tests/smoke.spec.ts` (`SKEL-01: 확인 화면에 시험용 응답 한 건이 표시된다`, `just accept` Playwright Chromium 단일 여정) |
| AC-2 | 시험용 서버 무응답·오류·형식 불일치·시간 초과 시 "시험용 연결 확인"과 "시험용 응답을 불러올 수 없습니다. 잠시 후 다시 열어 주세요."를 표시하고 내부 주소·오류를 숨김 | `src/app/__tests__/connection.test.tsx` (`reports unavailable and invalid responses without exposing the stand-in: aborted \| non-ok \| invalid \| hanging`) |
| AC-3 | `/`와 안전한 Next 프레임워크 정적 자산(`/_next/static/*`)의 `GET`/`HEAD` 외 모든 요청을 `403`(`Cache-Control: no-store`)으로 기본 거부하고, 시험용 서버는 `127.0.0.1:3101` 미전달로 `GET /connection` 외 요청을 거부하며 브라우저에 시험용 서버 주소나 인증 값을 전달하지 않음 | `src/lib/__tests__/screen-access.test.ts` (`denies every request except reading the approved screen and safe framework assets`), `src/__tests__/proxy.test.ts` (`enforces default deny in proxy with 403 and no-store`), `e2e/tests/smoke.spec.ts` (`SKEL-01: 확인 화면에 시험용 응답 한 건이 표시된다`, 표본 비허용 경로 `/other`·`/connection` `403`·`no-store` 및 내부 주소 비노출) |

## 비공개 접근 실증 기준 (Q-004)

Codespaces 포트 `3000`(Private)에서 실제로 확인한 동작 기준이다. 접속 URL 링크, 사용자 이름, 쿠키·토큰 등 민감 정보는 화면·로그·문서에 남기지 않는다.

- 포트 구성: Codespaces Ports 탭에서 포트 `3000`만 Private으로 열리고 로컬 루프백 포트 `3101`(시험용 서버)과 `3102`(Playwright 로컬 테스트 앱)는 전달되지 않는다. `just demo`는 접속 링크 없이 포트 `3000` 준비 안내만 출력한다.
- 소유자 요청: `GET /` 응답 상태 `200`, "시험용 연결 확인"과 "시험용 응답입니다." 표시. 추가 경로 `/connection`, `/other`와 `POST /` 요청은 `403` 거부.
- 익명 요청: 인증 없는 `GET /` 요청은 `302`로 차단되어 화면 내용에 접근 불가.
- 시험용 서버(`127.0.0.1:3101`): `GET /connection`만 허용하며 그 외 경로와 `POST` 요청은 `403` 거부.
- 시험용 서버 중지 상태: 실행 중인 화면 `/` 요청 시 "시험용 응답을 불러올 수 없습니다. 잠시 후 다시 열어 주세요."가 표시되고 시험용 서버 주소나 내부 오류 내용은 나타나지 않음.
- 브라우저 자동 확인 경계: `just accept`의 Playwright Chromium 검사는 로컬 루프백(`127.0.0.1:3102`, `127.0.0.1:3101`)에서 실제 로그인·실제 데이터 없이 단일 여정(`SKEL-01: 확인 화면에 시험용 응답 한 건이 표시된다`)을 실행하며, Codespaces Private 외부 접근 경계의 독립 확인을 대체하지 않는다.

## 지름길

| 레시피 | 효과 |
| --- | --- |
| `just up` | 루프백 시험용 서버 시작 (`127.0.0.1:3101`, 미전달) |
| `just demo` | Codespaces 포트 `3000`(Private)·`3101`(미전달) 사전 확인 후 시험용 서버와 비공개 화면(`127.0.0.1:3000`)을 백그라운드 실행하고, Ports 탭의 포트 `3000` 안내만 출력(접속 링크 미출력) |
| `just down` | 비공개 화면과 시험용 서버 모두 중지 |
| `just test` | 앱 단위·화면 통합 테스트(`app/src/**`)와 실제 HTTP 가드(`scripts/screen-acceptance.test.mjs`)를 포함한 루트 스크립트 테스트 실행 |
| `just accept` | `just lint` 실행 후 Playwright Chromium으로 단일 여정(`app/e2e/tests/smoke.spec.ts`, `SKEL-01: 확인 화면에 시험용 응답 한 건이 표시된다`)을 로컬 미전달 루프백 포트(`127.0.0.1:3102`, 시험용 서버 `127.0.0.1:3101`)에서 실행하고, 테스트가 직접 시작한 시험용 서버와 실행별 임시 디렉터리를 종료 시 정리함 |

저장하는 데이터, 로그인·역할, 공용 UI 카탈로그는 두지 않는다.

## 검증되지 않은 것

| ID | 빠진 검사 |
| --- | --- |
| SKEL-01 | Codespaces Private 외부 접근 경계(소유자 허용·익명 `302` 차단)의 자동 검사(로컬 루프백 브라우저 검사가 대체하지 않으며 Codespaces 실증으로 별도 확인) |
