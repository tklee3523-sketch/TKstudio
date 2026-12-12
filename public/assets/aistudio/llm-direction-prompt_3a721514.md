# TK STUDIO Portfolio — LLM 인수인계 지시문

첨부한 `tk-portfolio` 프로젝트(TK STUDIO — Video & Motion Portfolio)를 이어받아 현재 작업 환경에 맞게 구축·확장해 주세요.

## 1. 먼저 읽을 문서
1. `docs/LLM_HANDOFF.md` (기획 의도, 확정 UX 규칙, Admin·배포·테스트 이관 포인트)
2. `README.md` (전체 기능, 폴더 구조, 단축키, 실행 방법)
3. `docs/DESIGN_SYSTEM.md` (컬러·타이포·반응형·컴포넌트·YouTube 제어·접근성 규격)

## 2. 반드시 유지할 핵심 사양
- **디자인 시스템 (`DARK STUDIO // NLE`):** `#09090B`~`#18181B` 다크 스튜디오 팔레트와 단일 포인트 컬러(`#E5484D`). `ALL` 보기에서는 트랙 헤더 강조색을 쓰지 않고 솔로 선택 시에만 적용.
- **플레이어 & 타임라인 UX:**
  - `ProgramMonitor` 무음 프리뷰 + `650ms` 지연 `iframe` 노출 + 자막 강제 비활성화 + 좌우 더블탭 `±5초` 탐색 + 우측 하단 `SquarePlay`/전체화면(iOS 폴백 포함) 항시 노출
  - 세로(`9:16`) 프리뷰 및 세로보기 단독 플레이어 가로(`16:9`) 영상의 무음 블러 배경 동기화
  - 실제 재생 시간 기반 30초 컷 타임라인(`MAX_TIMELINE_CLIP_SEC = 30`) 및 장편 하이라이트 오프셋(`previewStartSec`)
  - 가로모드 무스크롤 `100dvh` 핏 / 세로보기 초슬림 미니 타임라인(`111px`) 상단 고정 + 하단 `Selected Works` 독립 스크롤
- **웹접근성(WCAG 2.1 AA) 및 공통 훅:** `useFullscreen`, `useDialogFocus`, `useDoubleTapSeek`, `useIsPortrait`, `BrandMark`, `SeekFeedbackOverlay` 구조 유지.

## 3. 현재 환경에 맞춰 재구성할 작업 (우선 수행)
1. **Admin(관리자) 시스템 환경 맞춤 구성:**
   - 현재 `src/hooks/usePortfolioStore.ts`와 `src/components/AdminModal.tsx`는 브라우저 `localStorage` 기반 프로토타입입니다.
   - **목표 환경:** [예: Supabase DB+Auth+Storage / Cloudflare D1+R2+Access / Firebase / 자체 REST API / 또는 정적 운영 시 Admin 비활성화]
   - 목표 환경에 맞춰 영속 저장소, 인증(Auth), 썸네일 업로드(WebP), `previewStartSec` 편집 및 정렬 기능을 설계·연동해 주세요.
2. **배포 환경 구성:**
   - `vite.config.ts`는 환경 중립적인 기본 설정이며, `index.html`의 OG/Twitter/JSON-LD 이미지 경로가 상대 경로(`/og-image.png`)입니다.
   - **목표 배포 환경 및 도메인:** [예: Cloudflare Pages / Vercel / Netlify / Docker+Nginx, 도메인: https://...]
   - 대상 플랫폼에 맞는 배포 설정, SPA 폴백, 정적 자산 캐시 헤더, `index.html`의 절대 URL(`canonical`, `og:url`, `og:image`, `twitter:image`)을 반영해 주세요.
3. **테스트 및 검증 방식 구성:**
   - 현재 작업 환경에 적합한 개발·프리뷰 실행 방식과 테스트 파이프라인(예: `npm run typecheck && npm run build`, Vitest 단위 테스트, Playwright 가로·세로 뷰포트·접근성 E2E 또는 플랫폼 프리뷰 검증)을 구성해 주세요.

## 4. 작업 방식
- 먼저 현재 환경에서 `npm install && npm run typecheck && npm run build`가 정상 통과하는지 확인한 뒤,
- Admin·배포·테스트 환경 구성을 위한 구체적인 아키텍처 제안과 변경 계획을 먼저 제시하고 승인 후 구현해 주세요.