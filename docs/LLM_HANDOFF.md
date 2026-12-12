# TK STUDIO — 프로젝트 기획 및 LLM 인수인계 문서 (Handoff Guide)

이 문서는 **TK STUDIO — Video & Motion Portfolio** 프로젝트를 다른 LLM 개발 환경이나 신규 배포·운영 환경으로 이관할 때, 기획 의도·확정된 UX 규칙·코드 아키텍처·**환경별 재구성 대상(Admin / 배포)**을 빠르게 파악하고 작업을 이어갈 수 있도록 정리한 인수인계서입니다.

---

## 1. 프로젝트 개요 및 기획 의도

* **서비스명:** TK STUDIO (`Digital Content Creator & Motion Designer`)
* **핵심 메시지:** *"기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다."*
* **컨셉:** 방송용 NLE(Non-Linear Editor) 콘솔과 4트랙 타임라인을 웹 포트폴리오에 그대로 이식한 **Work-First** 포트폴리오.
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

## 3. 작업 환경에 맞춰 재구성해야 할 영역 (필수 커스터마이징 포인트)

현재 프로젝트는 **로컬 개발 / 정적 SPA 프로토타입** 기준으로 구성되어 있습니다. 이관 대상 환경에 맞춰 아래 두 영역을 우선 재설계·구현하세요.

### 3.1 Admin(관리자) 기능 재구성
* **현재 구현 위치:**
  * `src/hooks/usePortfolioStore.ts` (`localStorage` 키 `tk_studio_portfolio_items_v1`, `addItem` / `updateItem` / `deleteItem` / `resetItems` / `exportJson`)
  * `src/components/AdminModal.tsx` (추가/수정 폼 및 JSON 내보내기 모달)
  * `src/App.tsx` (푸터 소형 설정 아이콘 및 `Ctrl/Cmd + Shift + A` 토글, 상단 `LOCAL ADMIN MODE` 바)
  * `src/components/SelectedWorksPanel.tsx` (`isAdmin` 시 수정/2-step 삭제 버튼 노출)
* **현재 한계:**
  * 브라우저 `localStorage`에만 저장되므로 다른 기기·방문자에게 반영되지 않고, 별도 인증(Auth)이 없습니다.
  * `AdminModal` 폼에 `previewStartSec`(하이라이트 시작 초) 입력 필드가 아직 없습니다.
* **대상 환경에 맞춘 권장 전환 방향:**
  * **백엔드/BaaS 환경 (Supabase, Firebase, Cloudflare D1/KV + R2, 자체 API 등):**
    * `usePortfolioStore.ts`의 내부 구현만 비동기 CRUD API 호출로 교체(훅 인터페이스 유지 가능)하고, 관리자 인증(로그인/세션 또는 Cloudflare Access/OAuth)을 연결합니다.
    * 썸네일 업로드 시 WebP 변환 및 스토리지(R2/S3/Supabase Storage 등) 연동을 추가하고, `AdminModal`에 `previewStartSec` 입력·순서 변경(드래그/위아래 이동)을 확장할 수 있습니다.
  * **완전 정적 / Git 기반 운영 환경:**
    * 운영 빌드에서 Admin UI를 숨기거나(`import.meta.env.DEV` 또는 환경변수 게이트), GitHub PR/CMS(Decap/Tina/Sanity 등)로 `src/data/portfolio.ts`(또는 JSON)를 관리하도록 전환합니다.

### 3.2 배포 환경 재구성
* **현재 설정 파일:**
  * `vite.config.ts` — 로컬 Tailscale Serve 테스트용으로 `host: '127.0.0.1'`, `port: 5174`, `allowedHosts: ['.ts.net']`가 설정되어 있습니다.
  * `index.html` — `og:image`, `twitter:image`, JSON-LD `image`가 상대 경로(`/og-image.png`, `/icon-512.png`)로 되어 있습니다.
* **배포 환경 적용 시 체크리스트:**
  1. **호스팅 플랫폼 설정:** 대상 환경(Vercel, Cloudflare Pages, Netlify, GitHub Pages, Docker/Nginx 등)에 맞게 빌드 명령(`npm run build`), 출력 디렉터리(`dist`), SPA 폴백(`/* -> /index.html`), 정적 자산 캐시 헤더(`/thumbnails/*`, `/assets/*`)를 구성합니다.
  2. **도메인 & OG/SEO 절대 URL 반영:** 실제 서비스 도메인이 확정되면 `index.html`에 `<link rel="canonical" href="https://<DOMAIN>/" />`, `og:url`, `og:image="https://<DOMAIN>/og-image.png"`, `twitter:image="https://<DOMAIN>/og-image.png"`를 절대 URL로 갱신합니다. (카카오톡·X·슬랙 등 외부 크롤러 호환 필수)
  3. **`vite.config.ts` 정리:** 대상 개발/배포 환경에 맞게 `base` 경로(서브패스 배포 시), `server` 옵션, 환경변수(`VITE_*`)를 조정합니다.

---

## 4. 포함된 파일 및 실행 방법

* **문서:** `README.md`, `docs/DESIGN_SYSTEM.md`, `docs/LLM_HANDOFF.md`, `docs/media/tk-portfolio-demo.mp4`
* **소스 코드:** `src/` 전체 (컴포넌트 9개, 훅 6개, 데이터·타입·유틸·스타일)
* **정적 자산:** `public/` 전체 (32개 로컬 WebP 썸네일, 파비콘/앱 아이콘 세트, `og-image.png`, `site.webmanifest`, `robots.txt`)
* **검증 명령:**
  ```bash
  npm install
  npm run typecheck
  npm run build
  ```
