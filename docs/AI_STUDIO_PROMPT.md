# Google AI Studio Build 인수인계 지시문

아래 내용을 그대로 복사해 **Google AI Studio (Build 모드)**에 프로젝트를 가져온 뒤 첫 프롬프트로 입력하세요.

---

```markdown
가져온 `tk-portfolio` 프로젝트(TK STUDIO — Video & Motion Portfolio)를 Google AI Studio Build 및 Cloud Run 배포 환경에 맞게 점검·구성해 주세요.

### 1. 먼저 읽을 프로젝트 문서
1. `docs/LLM_HANDOFF.md` (기획 의도, 확정 UX 규칙, Google AI Studio 맞춤 Admin·배포·테스트 가이드)
2. `README.md` (전체 기능, 폴더 구조, 단축키, 실행 방법)
3. `docs/DESIGN_SYSTEM.md` (컬러·타이포·반응형·컴포넌트·YouTube 제어·접근성 규격)

### 2. 반드시 유지할 확정 사양 (임의 변경 금지)
- **디자인 시스템 (`DARK STUDIO // NLE`):** `#09090B`~`#18181B` 다크 스튜디오 팔레트와 단일 포인트 컬러(`#E5484D`). `ALL` 보기에서는 타임라인 트랙 헤더 강조색을 쓰지 않고 솔로 선택 시에만 적용.
- **플레이어 & 타임라인 UX:**
  - `ProgramMonitor` 무음 프리뷰 + `650ms` 지연 `iframe` 노출 + 자막 강제 비활성화 + 좌우 더블탭 `±5초` 탐색 + 우측 하단 `SquarePlay`/전체화면(iOS 폴백 포함) 항시 노출
  - 세로(`9:16`) 프리뷰 및 세로보기 단독 플레이어 가로(`16:9`) 영상의 무음 블러 배경 동기화
  - 실제 재생 시간 기반 30초 컷 타임라인(`MAX_TIMELINE_CLIP_SEC = 30`) 및 장편 하이라이트 오프셋(`previewStartSec`: `prod-01` 38초, `vj-01` 208초)
  - 가로모드 무스크롤 `100dvh` 핏 / 세로보기 초슬림 미니 타임라인(`111px`) 상단 고정 + 하단 `Selected Works` 독립 스크롤
- **브랜드 에셋 & 웹접근성(WCAG 2.1 AA):** `public/` 내 32개 WebP 썸네일·파비콘·`og-image.png` 유지, 공통 훅(`useFullscreen`, `useDialogFocus`, `useDoubleTapSeek`, `useIsPortrait`) 및 스킵 링크·포커스 트랩·키보드 단축키 유지.

### 3. Google AI Studio 환경에 맞춰 진행할 작업
1. **런타임 및 빌드 호환 점검:**
   - 현재 React 19 + TypeScript + Vite 6 + Tailwind CSS v4 구성이 AI Studio Build Preview와 `npm run typecheck && npm run build`에서 오류 없이 동작하는지 먼저 확인해 주세요.
   - `public/thumbnails/*.webp`, `public/og-image.png`, 파비콘 정적 경로가 정상 서빙되는지 점검해 주세요.
2. **Admin(관리자) 시스템 구성:**
   - 현재 `src/hooks/usePortfolioStore.ts`와 `src/components/AdminModal.tsx`는 브라우저 `localStorage` 기반 프로토타입입니다.
   - AI Studio Build의 **Node.js 서버 런타임**을 활용해 서버 API(`/api/portfolio`) + 서버 사이드 시크릿(`ADMIN_PASSWORD`) 기반 관리자 인증 구조로 전환하는 방안을 제안해 주세요. *(클라이언트 코드에 비밀번호/시크릿 노출 금지)*
   - `AdminModal`에 `previewStartSec`(하이라이트 시작 초) 입력과 클립 순서 변경 기능 추가도 함께 설계해 주세요.
   - *(만약 정적 포트폴리오로만 배포할 경우 `VITE_ENABLE_ADMIN` 등으로 운영 Admin UI를 숨기는 대안도 함께 비교해 주세요.)*
3. **Cloud Run (AI Studio Publish) 배포 준비:**
   - AI Studio **Publish (Cloud Run)** 기준으로 SPA 폴백, 정적 자산 캐시, 배포 URL 확정 후 `index.html`의 `canonical` · `og:url` · `og:image` · `twitter:image` 절대 URL 반영 방법을 정리해 주세요.
4. **AI Studio Preview 기반 검증:**
   - Preview 창에서 가로(`100dvh` 무스크롤)·세로(`111px` 미니 타임라인 상단 고정 + 목록 독립 스크롤) 레이아웃, YouTube `postMessage` 브리지, 모달 포커스 트랩 및 단축키(`Space`/`K`/`J`/`L`/`F`/`ESC`)를 검증할 체크리스트를 기준으로 점검해 주세요.

### 4. 작업 진행 방식
- 먼저 현재 코드를 그대로 AI Studio Build 런타임에서 정상 실행·빌드되는지 확인한 뒤,
- Admin(서버 API + 인증 vs 정적 운영)과 Cloud Run 배포 구성을 위한 구체적인 설계안을 먼저 제안하고 제 확인 후 구현을 진행해 주세요.
```
