# Project: pomodoro-app

## Overview
- 단일 정적 웹 앱(HTML/CSS/JS)으로 구성된 집중력 뽀모도로 타이머, 오늘의 할 일 메모, 일별 집중 세션 통계 도구입니다.
- 빌드 도구나 프레임워크 없이 브라우저(`file://` 및 Vercel 정적 호스팅)에서 바로 실행 가능해야 합니다.

## File Structure
- `index.html`: 화면 레이아웃과 `style.css`, `app.js` 상대 경로 연결
- `style.css`: 색상 변수(`:root`), 카드 레이아웃, 반응형 스타일
- `app.js`: 세션 통계, 타이머 상태 관리, Web Audio 알림, 할 일 목록 및 `LocalStorage` 영속화

## Coding & Edit Rules
- **범위 제한:** 요청한 기능이나 버그와 무관한 리팩터링·파일명 변경은 하지 않습니다.
- **경로 규칙:** CSS/JS 연결은 반드시 상대 경로(`style.css`, `app.js`)를 유지합니다.
- **인코딩:** 모든 텍스트 파일은 UTF-8(BOM 없음)로 저장하고, Windows PowerShell 자동 덮어쓰기로 한글이 깨지지 않게 주의합니다.
- **데이터 호환성:** 기존 `LocalStorage` 키(`pomodoro_stats_v1`, `pomodoro_todos_v1`)와 스키마(`{ date, count }`, `{ id, text, done }`)를 임의로 바꾸지 않습니다.
- **UI 톤:** 밝은 배경(`#F5F5F7`), 흰색 카드, 네이비(`#1E3A5F`) 포인트, 모바일·데스크톱 가독성을 유지합니다.

## Verification Checklist
- `index.html`에서 `style.css`와 `app.js`가 404 없이 로드되는지 확인
- 할 일 추가·체크·삭제 후 새로고침 시 유지되는지 확인
- 집중 세션 완료 시 `LocalStorage` 통계가 증가하고 날짜가 바뀌면 초기화되는지 확인
- 변경 후 `git status`와 `git diff`로 의도한 파일만 수정됐는지 점검
