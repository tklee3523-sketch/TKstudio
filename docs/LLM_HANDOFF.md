# TK STUDIO — Google AI Studio 인수인계 문서 (Handoff Guide)

이 문서는 **TK STUDIO — Video & Motion Portfolio** 프로젝트를 **Google AI Studio (Build 모드 + Cloud Run 배포)** 환경으로 이관할 때, 기획 의도·확정 UX 규칙·코드 아키텍처·**Google AI Studio 맞춤 재구성 영역(Admin / 배포 / 테스트)**을 한눈에 파악하고 이어서 개발할 수 있도록 정리한 인수인계서입니다.

---

## 1. 프로젝트 개요 및 기획 의도

* **서비스명:** TK STUDIO (`Digital Content Creator & Motion Designer`)
* **핵심 메시지:** *"기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다."*
* **컨셉:** 방송용 NLE(Non-Linear Editor) 콘솔과 4트랙 타임라인을 웹 포트폴리오에 이식한 **Work-First** 포트폴리오.
  * 랜딩 즉시 프로그램 모니터(`ProgramMonitor`)에서 무음 프리뷰가 자동 재생되며, 하단 4트랙 타임라인(`V1`~`V4`)과 우측/하단 `Selected Works` 목록이 실시간 동기화됩니다.
* **콘텐츠 구성 (`src/data/portfolio.ts`, 총 32개 클립):**
  * `V1 Production` (`prod-01`, 16:9, `03:25`, 타임라인 하이라이트 시작 `38s`)
  * `V2 Short Form` (`short-01`~`short-29`, 9:16, `@biggam_couple` 채널 인기순 29개)
  * `V3 Video Journalist` (`vj-01`, 16:9, `05:31`, 타임라인 하이라이트 시작 `208s`)
  * `V4 Motion & 2D` (`motion-01`, 16:9, `00:44`)
* **채널 링크:**
  * YouTube: `https://www.youtube.com/@biggam_couple/shorts`
  * Instagram: `https://www.instagram.com/biggam_couple/`

---

## 2. 반드시 유지해야 할 확정 UX / 디자인 규칙

세부 토큰과 컴포넌트 규격은 `docs/DESIGN_SYSTEM.md` 및 `README.md`를 참고합니다. 아래 항목은 반복 검증을 거쳐 확정된 핵심 사양입니다.

1. **시각 언어 (`DARK STUDIO // NLE`):**
   * 모노크롬 다크 스튜디오 팔레트(`#09090B` ~ `#18181B`) + 단일 탈리 레드(`#E5484D`) 포인트.
   * `ALL` 보기에서 타임라인 트랙 헤더에는 강조색을 쓰지 않고, 특정 트랙을 **솔로 선택**했을 때만 `#E5484D`를 적용합니다.
2. **YouTube Embed 커스텀 제어 (`ProgramMonitor.tsx`, `VideoModal.tsx`, `src/utils/youtube.ts`):**
   * 상·하단 네이티브 크롬 차단(`controls=0`, `fs=0`, `iv_load_policy=3`, `pointer-events-none`, 수직 오버스캔 `-top-[320px] h-[calc(100%+640px)]`).
   * `playerState === 1` 확인 후 `650ms` 지연 `iframe` 노출로 초기 로딩·네이티브 페이드 은폐.
   * 자막 강제 비활성화(`cc_load_policy=0` + `unloadModule`/`setOption`).
   * 좌우(32%/68%) 더블 클릭·탭 `±5초` 탐색(`useDoubleTapSeek`), 중앙/단일 탭 재생·일시정지, 우측 하단 항시 노출 아이콘(`SquarePlay` 단독 플레이어 / 전체화면 + iOS 폴백 `useFullscreen`).
   * 세로(`9:16`) 프리뷰 및 세로보기 단독 플레이어의 가로(`16:9`) 영상에는 무음 블러 배경 영상을 동기화합니다.
3. **타임라인 30초 컷 & 하이라이트 오프셋:**
   * 마스터 타임라인은 `MAX_TIMELINE_CLIP_SEC = 30`으로 긴 영상을 30초로 컷해 숏츠 시인성을 확보(`6.5px/s`, `30초` 눈금, `현재 위치` 수동 스크롤 버튼).
   * `previewStartSec`이 지정된 클립은 해당 하이라이트 시점부터 즉시 재생·스크럽·재시작되며, 단독 플레이어(`VideoModal`)는 원본 `00:00`부터 전체 재생합니다.
4. **반응형 워크스페이스 (`src/index.css`):**
   * **표준 가로모드 (`>= 768px`, landscape, `h >= 600px`):** 세로 스크롤 없는 `100dvh` 핏, 우측 `Selected Works` 도킹 및 타임라인 하단 정렬.
   * **세로보기 · 모바일 (`< 1024px` portrait / `< 640px`, `h >= 620px`):** 한 줄 필 바 헤더(`.scrollbar-none`) + 모니터(`max-height: 32dvh`, 1줄 데크) + 초슬림 미니 타임라인(`111px`) 상단 고정, 하단 `Selected Works`만 독립 스크롤.
5. **웹접근성(WCAG 2.1 AA) 및 공통 모듈:**
   * 스킵 링크(`#main-content`), 모달 포커스 트랩·복원(`useDialogFocus`), 중첩 인터랙티브 요소 배제, `Header` 로빙 탭인덱스, `Timeline` `role="slider"` 키보드 스크러빙, `prefers-reduced-motion` 유지.

---

## 3. Google AI Studio 환경에 맞춘 재구성 가이드

현재 프로젝트는 **React 19 + TypeScript + Vite 6 + Tailwind CSS v4** 기반의 정적 SPA 프로토타입입니다. Google AI Studio Build 모드(React 프론트엔드 + Node.js 런타임 + Cloud Run 배포)에 맞춰 아래 세 영역을 구성하세요.

### 3.1 프로젝트 가져오기 (Google AI Studio Build)
* **권장 경로 1 (GitHub Import):** 저장소를 GitHub에 푸시한 뒤 Google AI Studio Build의 **Import from GitHub** 기능으로 바로 가져옵니다.
* **권장 경로 2 (파일 첨부):** `generated/tk-portfolio-handoff.zip` 또는 `generated/tk-portfolio-code-context.md`와 `docs/AI_STUDIO_PROMPT.md` 지시문을 함께 전달합니다.
* **주의:** `public/thumbnails/`의 로컬 WebP 썸네일 32개와 `public/og-image.png`, 파비콘 세트가 정적 자산 경로(`/thumbnails/...`, `/og-image.png`)로 참조되므로 `public/` 폴더 구조가 그대로 유지되어야 합니다.

### 3.2 Admin(관리자) 시스템 재구성
* **현재 구현 위치:**
  * `src/hooks/usePortfolioStore.ts` (`localStorage` 키 `tk_studio_portfolio_items_v1`, `addItem` / `updateItem` / `deleteItem` / `resetItems` / `exportJson`)
  * `src/components/AdminModal.tsx` (추가/수정 폼 및 JSON 내보내기 모달)
  * `src/App.tsx` (푸터 소형 설정 아이콘 및 `Ctrl/Cmd + Shift + A` 토글, 상단 `LOCAL ADMIN MODE` 바)
  * `src/components/SelectedWorksPanel.tsx` (`isAdmin` 시 수정/2-step 삭제 버튼 노출)
* **Google AI Studio Build 런타임 맞춤 구성 방향:**
  1. **Node.js 서버 API + 시크릿 인증 (권장 — 실운영용):**
     * AI Studio Build의 **Node.js 서버 런타임**에 포트폴리오 CRUD API(`/api/portfolio`)를 두고, 관리자 비밀번호(`ADMIN_PASSWORD` 등)는 **서버 사이드 시크릿(환경변수)**으로 보관해 클라이언트 번들에 노출되지 않도록 구성합니다.
     * `usePortfolioStore.ts`의 내부 저장 로직을 서버 API 호출로 전환하되, 컴포넌트에 노출되는 훅 인터페이스는 최대한 유지합니다.
     * 영속 저장소는 연결된 Google Cloud 프로젝트(Firestore 또는 Cloud Storage JSON 등)를 우선 고려하고, DB 미연결 초기 단계에서는 서버 파일/폴백 구조 + JSON 내보내기(`exportJson`)를 병행합니다.
     * `AdminModal` 폼에 `previewStartSec`(하이라이트 시작 초) 입력과 클립 순서 조정 기능을 추가합니다.
  2. **정적 포트폴리오 전용 운영 (백엔드 미사용 시):**
     * 일반 방문자에게 관리자 기능이 불필요하다면 `VITE_ENABLE_ADMIN` 환경변수 또는 개발 모드 조건으로 푸터 Admin 버튼과 단축키를 제어하고, `src/data/portfolio.ts` 직접 편집 흐름으로 단순화합니다.

### 3.3 배포 환경 구성 (Google AI Studio Publish / Cloud Run)
* **현재 설정:**
  * `vite.config.ts` — 환경 중립적인 기본 Vite 구성(`react`, `tailwindcss`).
  * `index.html` — `og:image`, `twitter:image`, JSON-LD `image`가 상대 경로(`/og-image.png`, `/icon-512.png`).
* **Publish (Cloud Run) 배포 체크리스트:**
  1. **런타임 호환 확인:** AI Studio Build가 생성/관리하는 Node.js 서버 및 Vite 빌드 설정(`npm run build` → `dist/`)이 Cloud Run 컨테이너에서 정상 기동되고, 모든 SPA 라우트가 `index.html`로 폴백되도록 구성합니다.
  2. **정적 자산 캐시:** `/assets/*` 및 `/thumbnails/*`에 장기 캐시 헤더를 적용해 32개 WebP 썸네일 로딩 속도를 유지합니다.
  3. **배포 URL 확정 후 OG/SEO 절대 경로 반영:** AI Studio Publish(`ai.studio` 무료 URL 또는 연결된 커스텀 도메인) 배포 후 확정된 도메인으로 `index.html`의 `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`를 `https://<DEPLOYED_DOMAIN>/og-image.png` 형태의 절대 URL로 갱신합니다.
  4. **YouTube IFrame `origin` 확인:** `src/utils/youtube.ts`는 `window.location.origin`을 자동 전달하므로, 배포된 HTTPS 도메인에서 `postMessage` 브리지(`650ms` 지연 노출, 재생·일시정지, 자막 비활성화)가 정상 동작하는지 확인합니다.

### 3.4 테스트 및 검증 방식 (Google AI Studio 기준)
* **빌드·타입 검증:** 변경 후 항상 `npm run typecheck && npm run build` 통과 여부를 확인합니다.
* **AI Studio Preview 창 검증:**
  * **가로모드:** 세로 스크롤 없이 `100dvh`에 모니터·타임라인·Selected Works·푸터가 딱 맞게 들어오는지 확인.
  * **세로모드/모바일:** 상단 한 줄 필 바(스크롤바 없음) + 모니터 + 초슬림 미니 타임라인(`111px`) 상단 고정 및 하단 목록 독립 스크롤 확인.
  * **플레이어 동작:** `prod-01`(`00:38~`) 및 `vj-01`(`03:28~`) 하이라이트 시작, 좌우 더블탭 `±5초`, `SquarePlay` 단독 플레이어(세로보기 가로 영상 블러 레터박스), 전체화면 및 iOS 폴백 확인.
  * **접근성:** 키보드 `Tab` 이동, 모달 포커스 트랩/복원, `Space`/`K`/`J`/`L`/`F`/`ESC` 단축키 동작 확인.
* **Cloud Run Publish 후 최종 확인:** 실제 공개 URL에서 링크 공유 미리보기(OG 카드)와 모바일 실기기 터치 인터랙션을 점검합니다.

---

## 4. 포함된 파일 및 실행 방법

* **문서:** `README.md`, `docs/DESIGN_SYSTEM.md`, `docs/LLM_HANDOFF.md`, `docs/AI_STUDIO_PROMPT.md`, `docs/media/tk-portfolio-demo.mp4`
* **소스 코드:** `src/` 전체 (컴포넌트 9개, 훅 6개, 데이터·타입·유틸·스타일)
* **정적 자산:** `public/` 전체 (32개 로컬 WebP 썸네일, 파비콘/앱 아이콘 세트, `og-image.png`, `site.webmanifest`, `robots.txt`)
* **기본 검증 명령:**
  ```bash
  npm install
  npm run typecheck
  npm run build
  ```
