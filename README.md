# TK Studio — Video & Motion Portfolio

영상·모션 제작자를 위한 NLE 타임라인 기반 포트폴리오 웹앱입니다.

## 기술 스택
- **Frontend & Language:** React 19, TypeScript (~5.8), Vite 6 (SPA)
- **Styling & Animation:** Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`), Lucide React
- **Typography:** Google Fonts (`Inter`, `Outfit`, `JetBrains Mono`)

## 주요 기능
- **NLE 프로그램 모니터 & 4트랙 자동 주행 타임라인:** `V1 Production` · `V2 Short Form` · `V3 Video Journalist` · `V4 Motion & 2D`
- **호버 스키머 & 썸네일 팝오버:** 재생을 멈추지 않고 마우스 포인터를 따라 이동하는 독립 스키머 바, 클릭 시 즉시 이동, 클립 호버 시 커서 추적 썸네일 팝오버
- **카테고리 필터링 & 반응형 레이아웃:** PC 가로 탭 / 모바일 2×2 네비게이션, 스크롤 방향 자동 숨김/표시, 와이드 데스크톱·모바일 가로형 우측 도킹 / 세로·좁은 화면 하단 전환
- **인페이지 비디오 플레이어 모달:** YouTube 일반 영상(16:9) 및 Shorts(9:16) 세로형 임베드 재생, `ESC`·배경 클릭 닫기
- **썸네일 처리:** `public/thumbnails/` 로컬 정적 WebP 이미지 우선 로드 → YouTube 썸네일(`maxresdefault` → `sddefault` → `hqdefault`) 폴백 → 로드 실패 시 스튜디오 플레이스홀더
- **로컬 관리자 모드:** 푸터 `Admin` 버튼(또는 `Ctrl/Cmd + Shift + A`)으로 `localStorage` 기반 프로젝트 추가·수정·삭제 및 JSON 코드 복사·다운로드 지원

## 개발 및 빌드
```bash
npm install
npm run dev       # 로컬 개발 서버
npm run typecheck # TypeScript 타입 검사
npm run build     # SPA 정적 번들 생성 (dist/)
npm run preview   # 빌드 결과 로컬 미리보기
```

## 배포 참고
특정 호스팅 벤더 설정 파일은 포함하지 않으며, 배포 환경에 맞춰 `npm run build` 산출물(`dist/`)을 정적 SPA로 서빙하면 됩니다.
