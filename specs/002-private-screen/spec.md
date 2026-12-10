# 기능 명세: 비공개 화면과 가짜 응답 한 건

Prerequisites: 001-common-foundation
Touches: justfile, .devcontainer/devcontainer.json, app/package.json, app/yarn.lock, app/tsconfig.json, app/eslint.config.mjs, app/next.config.mjs, app/.env.example, app/vitest.config.ts, app/stryker.config.json, app/mock-server.ts, app/src/**, scripts/screen-acceptance.test.mjs, docs/ARCHITECTURE.md, docs/FEATURE_MAP.md, docs/VERSIONS.md
Feature map: SKEL-01
Human gates: **/package.json, **/yarn.lock, **/tsconfig.json, **/eslint.config.*, **/next.config.*, **/.env.example

## 사용자 시나리오와 확인

요청자가 비공개로 열린 확인 화면(`/`)을 방문한다. 입력할 것은 없으며 화면에는 시험용 가짜 응답 한 건만 표시된다. 대시보드, CSV 읽기, 배치·시정조치 기능은 포함하지 않는다.

- **AC-1** Given 소유자가 Codespaces의 비공개 화면을 열 수 있고 시험용 서버(`127.0.0.1:3101`)가 준비된 상태, When `/`를 열면, Then 확인 화면(`/`)에 머무르며 “시험용 연결 확인”과 “시험용 응답입니다.”가 보인다.
- **AC-2** Given 시험용 서버가 응답하지 않거나 오류 상태·잘못된 형식의 응답을 반환하는 상태, When 소유자가 `/`를 열면, Then 확인 화면(`/`)에 “시험용 연결 확인”과 “시험용 응답을 불러올 수 없습니다. 잠시 후 다시 열어 주세요.”가 보이고 시험용 서버 주소나 내부 오류 내용은 표시되지 않는다.
- **AC-3** Given 비공개 화면이 실행 중인 상태, When 익명 방문자가 접속하거나 소유자가 허용되지 않은 경로 또는 읽기(`GET`/`HEAD`) 외의 메서드로 요청하면, Then 응답 내용에 접근할 수 없고(화면은 기본 거부 `403`, 외부 접속은 Codespaces Private 차단) 브라우저에 시험용 서버 주소가 전달되지 않는다. 시험용 서버는 `127.0.0.1:3101`에만 열려 전달 포트에서 제외되며 승인된 읽기 경로(`/connection`) 외에는 응답하지 않는다.

## 요구사항 및 성공 기준

저장하는 정보는 없다. 브라우저가 시험용 서버에 직접 요청하지 않으며 시험용 서버 주소나 인증 값을 브라우저·PR·증거에 남기지 않는다. 비공개 접근(소유자 성공 + 익명 차단)을 입증하지 못하면 다른 공개 방식으로 대체하지 않는다(Q-002, Q-004).
