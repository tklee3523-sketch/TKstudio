# TK STUDIO — Full Code & Documentation Context Bundle
- Total files bundled: 34
- Binary assets (32 WebP thumbnails, favicons, og-image.png, demo mp4) are included in `tk-portfolio-handoff.zip`.

## File Tree
```text
.gitignore
README.md
index.html
package-lock.json
package.json
tsconfig.app.json
tsconfig.json
tsconfig.node.json
vite.config.ts
docs/DESIGN_SYSTEM.md
docs/LLM_HANDOFF.md
docs/media/tk-portfolio-demo.mp4
public/apple-touch-icon.png
public/favicon-16x16.png
public/favicon-32x32.png
public/favicon.ico
public/favicon.svg
public/icon-192.png
public/icon-512.png
public/og-image.png
public/robots.txt
public/site.webmanifest
public/thumbnails/motion-2d-01.webp
public/thumbnails/production-01.webp
public/thumbnails/short-form-01.webp
public/thumbnails/short-form-02.webp
public/thumbnails/short-form-03.webp
public/thumbnails/short-form-04.webp
public/thumbnails/short-form-05.webp
public/thumbnails/short-form-06.webp
public/thumbnails/short-form-07.webp
public/thumbnails/short-form-08.webp
public/thumbnails/short-form-09.webp
public/thumbnails/short-form-10.webp
public/thumbnails/short-form-11.webp
public/thumbnails/short-form-12.webp
public/thumbnails/short-form-13.webp
public/thumbnails/short-form-14.webp
public/thumbnails/short-form-15.webp
public/thumbnails/short-form-16.webp
public/thumbnails/short-form-17.webp
public/thumbnails/short-form-18.webp
public/thumbnails/short-form-19.webp
public/thumbnails/short-form-20.webp
public/thumbnails/short-form-21.webp
public/thumbnails/short-form-22.webp
public/thumbnails/short-form-23.webp
public/thumbnails/short-form-24.webp
public/thumbnails/short-form-25.webp
public/thumbnails/short-form-26.webp
public/thumbnails/short-form-27.webp
public/thumbnails/short-form-28.webp
public/thumbnails/short-form-29.webp
public/thumbnails/video-journalist-01.webp
src/App.tsx
src/index.css
src/main.tsx
src/vite-env.d.ts
src/components/AdminModal.tsx
src/components/BrandMark.tsx
src/components/Header.tsx
src/components/ProgramMonitor.tsx
src/components/SeekFeedbackOverlay.tsx
src/components/SelectedWorksPanel.tsx
src/components/ThumbnailImage.tsx
src/components/Timeline.tsx
src/components/VideoModal.tsx
src/data/portfolio.ts
src/hooks/useDialogFocus.ts
src/hooks/useDoubleTapSeek.ts
src/hooks/useFullscreen.ts
src/hooks/useIsPortrait.ts
src/hooks/usePortfolioStore.ts
src/hooks/useScrollDirection.ts
src/types/portfolio.ts
src/utils/youtube.ts
```

---

## `docs/LLM_HANDOFF.md`

````markdown
# TK STUDIO — 프로젝트 기획 및 LLM 인수인계 문서 (Handoff Guide)

이 문서는 **TK STUDIO — Video & Motion Portfolio** 프로젝트를 다른 LLM 개발 환경이나 신규 배포·운영 환경으로 이관할 때, 기획 의도·확정된 UX 규칙·코드 아키텍처·**환경별 재구성 대상(Admin / 배포 / 테스트)**을 빠르게 파악하고 작업을 이어갈 수 있도록 정리한 인수인계서입니다.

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

현재 프로젝트는 **정적 SPA 프로토타입** 기준으로 구성되어 있습니다. 이관 대상 환경에 맞춰 아래 세 영역을 우선 재설계·구현하세요.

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
  * `vite.config.ts` — 특정 호스팅·네트워크 종속 설정을 제거한 기본 Vite 구성(`react`, `tailwindcss`)입니다.
  * `index.html` — `og:image`, `twitter:image`, JSON-LD `image`가 상대 경로(`/og-image.png`, `/icon-512.png`)로 되어 있습니다.
* **배포 환경 적용 시 체크리스트:**
  1. **호스팅 플랫폼 설정:** 대상 환경(Vercel, Cloudflare Pages, Netlify, GitHub Pages, Docker/Nginx 등)에 맞게 빌드 명령(`npm run build`), 출력 디렉터리(`dist`), SPA 폴백(`/* -> /index.html`), 정적 자산 캐시 헤더(`/thumbnails/*`, `/assets/*`)를 구성합니다.
  2. **도메인 & OG/SEO 절대 URL 반영:** 실제 서비스 도메인이 확정되면 `index.html`에 `<link rel="canonical" href="https://<DOMAIN>/" />`, `og:url`, `og:image="https://<DOMAIN>/og-image.png"`, `twitter:image="https://<DOMAIN>/og-image.png"`를 절대 URL로 갱신합니다. (카카오톡·X·슬랙 등 외부 크롤러 호환 필수)
  3. **`vite.config.ts` 정리:** 대상 개발/배포 환경에 맞게 `base` 경로(서브패스 배포 시), `server` 옵션, 환경변수(`VITE_*`)를 조정합니다.

### 3.3 테스트 및 검증 방식 재구성
* **원칙:** 특정 로컬 네트워크·터널에 의존하지 않고, 인수인계받는 작업 환경(로컬 브라우저, 클라우드 프리뷰, CI/CD, 컨테이너 등)에서 표준 방식으로 실행·검증할 수 있도록 구성합니다.
* **기본 검증 명령:** `npm run typecheck && npm run build`
* **대상 환경에 맞춘 테스트 확장 권장 항목:**
  * **개발/프리뷰 확인:** 대상 환경에 맞는 `npm run dev` / `npm run preview` 또는 플랫폼 프리뷰 URL(Vercel/Cloudflare Preview 등) 기반 확인.
  * **자동화 테스트(필요 시 추가):** Vitest(타임라인 계산 `buildTimelineClips`, `youtube.ts` 파서 단위 테스트) 및 Playwright(가로 `1280×720` 무스크롤 핏, 세로 `390×844` 미니 타임라인 상단 고정·목록 독립 스크롤, 모달 포커스 트랩·키보드 단축키 E2E 검증).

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
````

---

## `README.md`

````markdown
# TK STUDIO — Video & Motion Portfolio

영상·모션 제작자를 위한 방송용 NLE 타임라인 컨셉의 포트폴리오 웹앱입니다.

## 기술 스택
- **Frontend & Language:** React 19, TypeScript (~5.8), Vite 6 (SPA)
- **Styling & Animation:** Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`), Lucide React
- **Typography:** Google Fonts (`Inter`, `Outfit`, `JetBrains Mono`)

## 주요 기능
- **프로그램 모니터 (`ProgramMonitor`):**
  - 무음 자동 재생 프리뷰 및 `16:9` / `9:16` 비율별 프레이밍 지원 (`9:16` 세로 영상은 확대·블러 처리된 무음 배경 영상 동시 동기화)
  - 수직 오버스캔 클리핑(`controls=0`, `fs=0`, `iv_load_policy=3`, `pointer-events-none`)으로 네이티브 크롬을 차단하고, 실제 재생(`playerState === 1`) 확인 후 `650ms` 지연 `iframe` 페이드인으로 초기 네이티브 페이드를 가림
  - 좌우 영역(32% / 68%) 더블 클릭·탭 `±5초` 탐색 및 누적 시각 피드백(`SeekFeedbackOverlay`), 중앙/단일 클릭·탭 즉시 재생·일시정지
  - 우측 하단 항시 노출 아이콘 컨트롤: 단독 사운드 플레이어 진입(`SquarePlay`) 및 전체화면(`Maximize` / `Minimize`, iOS Safari 등 미지원 브라우저용 폴백 전체화면 포함)
  - 24FPS SMPTE 타임코드, 모든 플레이어 자막 강제 비활성화(`cc_load_policy=0` + `unloadModule`/`setOption`), 스마트 이전/다음 규칙 지원:
    - **이전 (`J`):** 재생 `3초` 이상(짧은 클립은 길이의 절반 이상) 진행 시 현재 클립 하이라이트 시작 지점으로 재시작, 미만일 때는 이전 클립 이동(마지막 클립을 이미 조회한 경우 첫 클립에서도 마지막 클립으로 순환)
    - **다음 (`L`):** 활성 클립이 2개 이상이면 항상 다음 클립으로 이동하며 마지막 클립에서 첫 클립으로 순환
- **4트랙 NLE 타임라인 (`V1`~`V4`) & 하이라이트 30초 컷:**
  - `V1 Production` · `V2 Short Form` · `V3 Video Journalist` · `V4 Motion & 2D` 총 32개 클립(대표 4개 + `@biggam_couple` 인기순 쇼츠 28개)
  - 32개 전 클립의 실제 YouTube 재생 시간을 메타데이터(`runtimeLabel`)에 반영하고, 마스터 타임라인은 긴 영상을 최대 **30초(`MAX_TIMELINE_CLIP_SEC = 30`)**로 컷해 전체 길이(`09:59`)와 숏츠 시인성을 균형 있게 유지
  - 긴 영상은 포트폴리오 오프닝으로 인상적인 하이라이트 구간(`previewStartSec`: `prod-01` `00:38~`, `vj-01` `03:28~`)부터 즉시 시작하며, 타임라인 스크럽·`±5초` 탐색·재시작이 모두 해당 오프셋 기준으로 양방향 동기화
  - 가로 스크롤(`6.5px/s` 스케일, `30초` 일정 주기 눈금), `현재 위치` 수동 이동 버튼, 독립 호버 스키머 바 및 뷰포트 클램핑 썸네일 팝오버 제공
  - `ALL` 보기에서는 트랙 헤더 무채색 유지, 특정 트랙 솔로 선택 시에만 강조색(`#E5484D`) 인디케이터·배지 표시
- **반응형 스튜디오 워크스페이스 & 세로보기 미니 타임라인 UX:**
  - **표준 가로모드 (`>= 768px`, landscape, `height >= 600px`):** 세로 스크롤 없는 `100dvh` 뷰포트 핏, 푸터 하단 고정, `Selected Works` 우측 도킹 및 타임라인 하단 정렬
  - **세로보기 · 모바일 (`< 1024px` portrait / `< 640px`, `height >= 620px`):**
    - 상단 한 줄 카테고리 필 바(`.scrollbar-none`으로 스크롤바 높이 손실 억제) + 모니터(`max-height: 32dvh`, 1줄 데크) + 초슬림 미니 타임라인(`111px`: `38px` 코드 배지 컬럼, `15px` 트랙 4줄)을 상단에 고정하고, 하단 `Selected Works` 목록만 독립 스크롤
  - **Selected Works 목록:** 헤더에 현재 선택 카테고리 배지(`ALL` / `V1 · Production` 등) 표시, 전 항목 일관된 3줄 높이, 우측 외부 링크 아이콘(`moreUrl` 미지정 항목은 해당 영상 YouTube 원본 URL로 자동 폴백)
  - **미니멀 푸터:** YouTube · Instagram 브랜드 SVG 아이콘 및 소형 `Admin` 아이콘 버튼(`20×20px`)
- **인페이지 사운드 모달 (`VideoModal`):**
  - `SquarePlay` 버튼 또는 타임라인 클립 더블클릭으로 원본 전체 영상 사운드 재생
  - 세로보기에서 `16:9` 가로 영상을 열 경우 상하 레터박스 영역에 무음 블러 배경 영상을 동기화해 세로 영상과 동일한 몰입감 제공
  - 좌우 더블탭 `±5초` 탐색, 하단 시크바 드래그·클릭 탐색, 음소거, 전체화면(iOS 폴백 포함), 모달 종료 시 타임라인 재생 상태 자동 복원
- **브랜드 아이덴티티 · 파비콘 · SEO · 링크 공유 미리보기:**
  - TK STUDIO 전용 벡터 로고(`BrandMark.tsx`, `public/favicon.svg`) 및 멀티 디바이스 아이콘 세트(`favicon.ico`, `16/32px` PNG, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`)
  - 링크 공유 미리보기 전용 `1200×630` OG 이미지(`public/og-image.png`), Open Graph / Twitter Card(`summary_large_image`), JSON-LD(`ProfilePage` + `Person`), `robots.txt` 구성
- **웹접근성(WCAG 2.1 AA) & 공통 아키텍처:**
  - 본문 건너뛰기 링크(`#main-content`), 모달 포커스 트랩·복원(`useDialogFocus`), 중첩 인터랙티브 요소 제거, `Header` 탭 로빙 탭인덱스(`←`/`→`/`Home`/`End`), `Timeline` 슬라이더(`role="slider"`) 키보드 스크러빙, `prefers-reduced-motion` 및 전역 `:focus-visible` 지원
  - 공통 훅(`useFullscreen`, `useDialogFocus`, `useDoubleTapSeek`, `useIsPortrait`, `usePortfolioStore`, `useScrollDirection`)과 공통 컴포넌트(`BrandMark`, `SeekFeedbackOverlay`, `ThumbnailImage`)로 모듈화
- **로컬 관리자 모드 (`AdminModal`):**
  - 푸터 설정 아이콘 또는 `Ctrl/Cmd + Shift + A`로 진입
  - `localStorage` 기반 프로젝트 추가·수정·삭제(2-step 삭제 가드), YouTube URL/ID 실시간 검증(`aria-invalid`/`role="alert"`), JSON 복사·다운로드 및 기본값 초기화 지원

## 프로젝트 구조
```text
public/
├── favicon.svg / favicon.ico / favicon-16x16.png / favicon-32x32.png
├── apple-touch-icon.png / icon-192.png / icon-512.png / site.webmanifest
├── og-image.png / robots.txt
└── thumbnails/           # 32개 로컬 WebP 썸네일
src/
├── components/
│   ├── Header.tsx              # BrandMark + 반응형 카테고리 탭(로빙 탭인덱스)
│   ├── BrandMark.tsx           # TK STUDIO 전용 벡터 로고
│   ├── ProgramMonitor.tsx      # 무음 프리뷰 모니터 + 하이라이트/블러/전체화면
│   ├── Timeline.tsx            # 4트랙 가로 스크롤 NLE 타임라인 + 슬라이더 A11y
│   ├── SelectedWorksPanel.tsx  # 카테고리 배지 + 균일 높이 클립 목록
│   ├── VideoModal.tsx          # 단독 사운드 플레이어 모달 + 세로 레터박스 블러
│   ├── SeekFeedbackOverlay.tsx # ±5초 더블탭 누적 피드백 오버레이
│   ├── AdminModal.tsx          # localStorage 기반 관리자 모달
│   └── ThumbnailImage.tsx      # 로컬 WebP 우선 + YouTube 순차 폴백
├── hooks/
│   ├── useFullscreen.ts        # 네이티브 Fullscreen + iOS 폴백 전체화면
│   ├── useDialogFocus.ts       # 모달 포커스 트랩·복원·스크롤 잠금
│   ├── useDoubleTapSeek.ts     # 좌우 더블탭 ±5초 탐색 및 피드백 상태
│   ├── useIsPortrait.ts        # 세로 뷰포트 방향 감지
│   ├── usePortfolioStore.ts    # localStorage 영속 스토어
│   └── useScrollDirection.ts   # 헤더 자동 숨김용 스크롤 방향 감지
├── data/portfolio.ts           # 32개 포트폴리오 데이터 + 30초 컷 타임라인 빌더
├── types/portfolio.ts          # 트랙·클립·하이라이트 타입 정의
└── utils/youtube.ts            # 임베드 URL, postMessage 파서, SMPTE/시간 포맷터
```

## 키보드 단축키
| 단축키 | 동작 |
|---|---|
| `Space` / `K` | 재생 / 일시정지 (전역 캡처 — 타임라인 및 사운드 모달) |
| `J` / `L` | 이전(3초 이상 시 클립 시작 재시작) / 다음 클립 이동 |
| `F` | 플레이어 전체화면 토글 (모니터 포커스 및 사운드 모달) |
| `←` / `→` | 사운드 모달 ±5초 탐색 · 타임라인 슬라이더 ±5초 (`Shift` 시 ±15초) · 헤더 탭 이동 |
| `Home` / `End` | 타임라인 슬라이더 및 헤더 탭 처음/끝 이동 |
| `M` | 사운드 모달 음소거 토글 |
| `Ctrl/Cmd + Shift + A` | 로컬 관리자 모드 토글 |
| `ESC` | 열린 모달 닫기 · 폴백 전체화면 종료 · 플레이어 오버레이 숨김 |

## 개발 및 빌드
```bash
npm install
npm run dev       # 로컬 개발 서버 실행
npm run typecheck # TypeScript 타입 검사
npm run build     # SPA 정적 번들 생성 (dist/)
npm run preview   # 빌드 결과 로컬 미리보기
```

## 배포 참고
특정 호스팅 벤더 설정 파일은 포함하지 않으며, 배포 환경에 맞춰 `npm run build` 산출물(`dist/`)을 정적 SPA로 서빙하면 됩니다. 실제 도메인 배포 시 `index.html`의 `og:image`와 `twitter:image`를 절대 URL(`https://<도메인>/og-image.png`)로 지정하면 외부 메신저·SNS 크롤러 호환성을 더욱 높일 수 있습니다.

## 디자인 시스템 문서
공통 재사용을 위한 브랜드 에셋·컬러·타이포그래피·반응형 레이아웃·NLE 컴포넌트·YouTube 제어·웹접근성 및 훅 아키텍처 규격은 [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)에 정리되어 있습니다.
````

---

## `docs/DESIGN_SYSTEM.md`

```markdown
# TK STUDIO Design System (`DARK STUDIO // NLE`)

TK STUDIO 포트폴리오 웹앱에서 확정된 **모노크롬 다크 스튜디오 & 방송용 NLE(Non-Linear Editor) 디자인 시스템** 명세입니다.  
다른 영상·크리에이티브·미디어 툴링 웹 프로젝트에서도 동일한 시각 언어, 반응형 구조, 접근성, 미디어 임베드 및 공통 훅 패턴을 재사용할 수 있도록 정리했습니다.

* **실제 구동 예시 동영상:** [`docs/media/tk-portfolio-demo.mp4`](./media/tk-portfolio-demo.mp4)

---

## 1. 디자인 원칙 (Design Principles)

1. **Work-First Hierarchy (작업물 최우선):** 랜딩 즉시 프로그램 모니터와 타임라인이 시선을 점유하며, 장식적 히어로 배너나 과도한 텍스트를 배제합니다.
2. **Broadcast Monochrome + Single Tally Accent:** 어두운 스튜디오 콘솔 톤(`#09090B`~`#18181B`)을 바탕으로, 활성 재생·녹화·솔로 선택·포커스 상태에만 단일 탈리(Tally) 레드(`#E5484D`)를 사용합니다.
3. **NLE Spatial Consistency (공간 고정성):** 솔로 트랙 전환 시에도 마스터 타임라인의 트랙과 클립 위치를 유지해 사용자의 공간 기억을 깨지 않습니다.
4. **Fluid Cross-Device Ergonomics:** 표준 가로 화면은 무스크롤 `100dvh` 뷰포트 핏으로, 모바일·세로 화면은 초슬림 미니 타임라인 상단 고정 + 하단 목록 독립 스크롤로 최적화합니다.
5. **Accessible by Default (WCAG 2.1 AA):** 모든 모달·탭·슬라이더·목록·플레이어가 키보드만으로 완전히 제어되며, `prefers-reduced-motion`과 스크린리더 시맨틱을 준수합니다.

---

## 2. 브랜드 아이덴티티 · 아이콘 · SEO/OG

### 2.1 전용 브랜드 마크 (`BrandMark.tsx`, `public/favicon.svg`)
* **모티프:** 다크 스튜디오 라운드 스퀘어(`#18181D → #09090B`, `rx=14`) 내부에 기하학적 `TK` 모노그램(`#FAFAFA`), 우측 상단 라이브 REC 도트(`#E5484D`), 하단 NLE 타임라인 진행 바(`#E5484D`)를 조합.
* **SVG ID 충돌 방지:** `BrandMark.tsx`는 React `useId()`로 그라데이션 ID를 동적 생성해 페이지 내 여러 위치에 재사용해도 안전합니다.

### 2.2 파비콘 · 앱 아이콘 · 공유 미리보기 (`public/`, `index.html`)
| 에셋 | 규격 | 용도 |
|---|---|---|
| `favicon.svg` / `favicon.ico` | Vector / `16×16` + `32×32` | 모던·레거시 브라우저 탭 파비콘 |
| `favicon-16x16.png`, `favicon-32x32.png` | `16×16`, `32×32` PNG | 표준 PNG 파비콘 |
| `apple-touch-icon.png` | `180×180` PNG | iOS 홈 화면 아이콘 |
| `icon-192.png`, `icon-512.png` | `192×192`, `512×512` PNG | `site.webmanifest` PWA 아이콘 (`any maskable`) |
| `og-image.png` | `1200×630` PNG | 링크 공유 카드 (TK STUDIO 로고·타이틀·포지셔닝·트랙 칩·타임코드) |
| `robots.txt` / JSON-LD | `ProfilePage` + `Person` | 검색 엔진 색인 및 구조화 데이터 |

---

## 3. 디자인 토큰 (Design Tokens)

### 3.1 컬러 시스템 (Color Palette)

| 역할 | 토큰 / 값 | 사용처 |
|---|---|---|
| **Canvas Background** | `--color-studio-bg` / `#09090B` | 페이지 기본 배경, 타임코드 웰(Well), 입력 필드 배경 |
| **Sub-Surface (Panel Inset)** | `#0A0A0D` / `#0D0D10` / `#0E0E11` | 타임라인 레인, 트랙 헤더 컬럼, 룰러, 모달 푸터 |
| **Primary Surface (Card)** | `--color-studio-surface` / `#111113` | 모니터 카드, 타임라인 패널, Selected Works 빈, 모달 본체 |
| **Elevated Control** | `--color-studio-elevated` / `#18181B` | 트랜스포트 버튼, 외부 링크 버튼, 비활성 클립(`#16161A`), 활성 클립(`#1F1F24`) |
| **Single Tally Accent** | `--color-studio-accent` / `#E5484D` | 플레이헤드, 라이브 탈리 도트, 클립 진행률 바, 솔로 선택 트랙 배지/바, 활성 목록 인디케이터, 관리자 경고/삭제 확인 |
| **Primary Action Fill** | `zinc-100` (`#F4F4F5`) + `zinc-950` 텍스트 | 활성 탭 필(Pill), 재생 버튼, 주요 CTA (`Add Project`, `Copy JSON`) |
| **Text Hierarchy** | `white` / `zinc-100` / `zinc-300` / `zinc-400` / `zinc-500` | 제목 → 본문/라벨 → 메타데이터 → 보조 힌트 |
| **Hairline Borders** | `white/8`, `white/10`, `white/12`, `white/15`, `white/25` | 패널 외곽(`white/10`), 구분선(`white/6`~`white/10`), 호버/포커스(`white/25`~`white/40`) |

### 3.2 타이포그래피 (Typography)

| 역할 | 패밀리 | Tailwind 토큰 | 주요 스타일 규격 |
|---|---|---|---|
| **Display / Headings** | `Outfit`, `Inter`, sans-serif | `font-display` | `text-base sm:text-lg font-semibold tracking-tight` (모니터 제목), `text-sm font-bold` (브랜드 로고) |
| **Body / UI** | `Inter`, system-ui, sans-serif | `font-sans` | `text-xs sm:text-sm` (설명·본문), `text-[11px] font-medium` (클립·트랙 라벨) |
| **Technical / Timecode** | `JetBrains Mono`, monospace | `font-mono` | `text-[10px] uppercase tracking-wider` (상태 배지·메타), `text-xs tabular-nums` (24FPS SMPTE 타임코드 `HH:MM:SS:FF`) |

> **숫자 정렬 규칙:** 타임코드, 룰러 눈금, 클립 카운터 등 값이 실시간 변하는 모든 수치에는 반드시 `tabular-nums`를 적용해 레이아웃 흔들림을 방지합니다.

### 3.3 간격 · 라운드 · 트랙 높이 변수 (`src/index.css`)

* **컨테이너 최대 폭:** `max-w-[1600px]`, 좌우 패딩 `px-3 sm:px-5`
* **패널 모서리 반경:** 메인 카드·모달 `rounded-xl` (`12px`), 내부 버튼·배지·클립 `rounded-md` (`6px`), 초소형 칩 `rounded` (`4px`)
* **반응형 트랙 높이 변수 (`--studio-track-h`):**
  * 기본 데스크톱: `3.5rem` (`56px`)
  * 중간 높이 가로 뷰포트(`600px ~ 860px`): `2.625rem` (`42px`)
  * 세로보기·모바일 초슬림 미니 타임라인: `0.9375rem` (`15px`)
* **스크롤바 유틸리티:**
  * `.studio-scroll`: `6px` 폭, 투명 트랙, `rgba(255,255,255,0.14)` 썸 (`hover: 0.28`)
  * `.scrollbar-none`: 모바일 상단 필 바 등 가로 스크롤바 높이 손실을 억제해야 하는 영역에 적용

---

## 4. 반응형 레이아웃 아키텍처 (`.studio-workspace`)

| 뷰포트 조건 | 페이지 스크롤 | 그리드 구조 | 모니터 & 타임라인 | `Selected Works` 배치 | 헤더 네비게이션 |
|---|:---:|---|---|---|---|
| **표준 가로모드** (`>= 768px`, landscape, `h >= 600px`) | 없음 (`100dvh`) | `minmax(0, 1fr) 310px` (`xl: 360px`) | 가변 16:9 모니터 + 풀 타임라인 (`--studio-track-h: 42~56px`) | 우측 도킹 (`position: absolute; inset: 0`), 타임라인 하단과 정확히 정렬 | 단일 가로 필 바 (`All` + `V1`~`V4`) |
| **세로보기 · 모바일** (`< 1024px` portrait / `< 640px`, `h >= 620px`) | 없음 (`100dvh`) | `1fr` / `auto minmax(0, 1fr)` | 상단 고정: `max-height: 32dvh` 모니터(1줄 데크) + **초슬림 미니 타임라인(`111px`)** | 하단 남은 영역 전체에서 독립 세로 스크롤 | 한 줄 고정 필 바 (`All`, `V1 Prod`~`V4 2D`, `.scrollbar-none`) |
| **초소형 화면** (`h < 600px` 가로 / `h < 620px` 세로) | 자연 스크롤 | 방향별 기본 그리드 | 자연 비율(`aspect-video`) 복귀 | 자연 흐름 배치 | 자동 숨김 헤더 |

---

## 5. 핵심 컴포넌트 패턴 (Component Patterns)

### 5.1 Auto-Hide Header (`Header.tsx`)
* `BrandMark` 전용 로고 + `TK STUDIO // TIMELINE` 워드마크.
* `useScrollDirection({ threshold: 10, topOffset: 56 })` 기반 스크롤 방향 감지 (세로 `100dvh` 고정 모드에서는 인플로우 고정).
* 데스크톱·모바일 모두 `<nav>` 내부에 `role="tablist"`를 두고, `ArrowLeft` / `ArrowRight` / `Home` / `End` 로빙 탭인덱스(`tabIndex`) 지원.
* 활성 탭은 `layoutId="desktop-category-pill"` 스프링 애니메이션으로 이동하며, 활성 트랙 재클릭 시 `All`로 토글 복귀.

### 5.2 Program Monitor (`ProgramMonitor.tsx`)
* **상단 상태 바:** 라이브 탈리 도트(`#E5484D`) + 트랙 코드/비율 배지 + `MUTED PREVIEW` 상태 표시.
* **뷰포트 프레이밍:**
  * `16:9`: 전체 폭 16:9 스테이지.
  * `9:16` (Shorts): 중앙 `aspect-[9/16]` 프레임 + 확대·블러(`scale-110 blur-2xl brightness-[0.65]`) 처리된 무음 배경 영상(`bgIframeRef`) 동시 재생·동기화.
* **인터랙션 & 항시 노출 컨트롤:**
  * 중앙/단일 클릭·탭 시 즉시 재생·일시정지, 좌우 32%/68% 영역 더블 클릭·탭 시 `±5초` 탐색 + `SeekFeedbackOverlay` 누적 피드백.
  * 우측 하단(`right-3 bottom-3`)에 **항시 노출 원형 아이콘 버튼(`36×36px`)** 2개 배치: `SquarePlay`(단독 사운드 플레이어 진입) · `Maximize`/`Minimize`(네이티브/iOS 폴백 전체화면).
* **하단 정보 & 트랜스포트 데크:** 데스크톱은 메타·제목·설명·24FPS SMPTE 타임코드·트랜스포트 버튼(`J`/`Space`/`L`), 세로보기에서는 제목 + 트랜스포트 버튼 1줄로 압축.

### 5.3 Multi-Track NLE Timeline (`Timeline.tsx`)
* **실제 길이 30초 컷 & 비례 스케일:**
  * `buildTimelineClips()`에서 `MAX_TIMELINE_CLIP_SEC = 30` 상한 적용(긴 영상 30초 컷, 쇼츠 원본 길이 유지).
  * `6.5px/s` 스케일 + `30초` 일정 주기 눈금으로 긴 영상과 숏츠 모두 시인성 확보, 초단편 클립 최소 폭 `max(4px, ...)` 보장.
* **가로 스크롤 & 수동 이동:** `.studio-scroll` 가로 스크롤 + 헤더 우측 `현재 위치`(`LocateFixed`) 버튼으로 플레이헤드 중앙 스무스 스크롤.
* **트랙 선택 인디케이터 규칙:**
  * `ALL` 보기에서는 재생 중인 트랙에 무채색(`bg-white/30`, `bg-zinc-800`)만 사용해 선택 상태와 혼동 방지.
  * 특정 트랙 솔로 선택 시에만 강조색(`#E5484D`) 좌측 바 및 코드 배지(`bg-[#E5484D] text-white`) 표시.
* **세로보기 미니 타임라인 (`111px`):** 좌측 트랙 컬럼 `38px`(코드 배지만 표시), 룰러·트랙 높이 각 `15px`, 클립 내부 썸네일 숨김 및 초슬림 텍스트 표시.
* **키보드 접근성:** 레인 컨테이너에 `role="slider"`, `aria-valuemin/max/now/valuetext` 부여 및 `←`/`→`(±5초, `Shift` 시 ±15초), `Home`/`End` 키보드 스크러빙 지원.

### 5.4 Selected Works Side Bin (`SelectedWorksPanel.tsx`)
* **헤더:** `SELECTED WORKS` + 클립 수 카운터 + **현재 선택 카테고리 배지**(`ALL` 또는 `V1 · Production` 등).
* **일관된 항목 높이 & 접근성 구조:**
  * 모든 항목이 동일한 3줄 메타(번호·트랙·비율·시작시간 / 제목 / 역할·연도)로 고정 높이(모바일 `73px`, 데스크톱 `77px`) 유지.
  * 중첩 인터랙티브 요소를 제거해 항목 선택 `<button type="button" aria-current>`과 우측 액션 버튼(`ExternalLink`, 관리자 `Pencil`/`Trash2`)을 형제 요소로 분리.
* **외부 링크 폴백:** `moreUrl`이 없는 항목도 `getYoutubeWatchUrl(clip.youtubeId, clip.aspect)`로 연결해 전 항목에 `ExternalLink` 아이콘 제공.

### 5.5 In-Page Video Modal (`VideoModal.tsx`) & Admin Modal (`AdminModal.tsx`)
* **VideoModal:**
  * `useDialogFocus` 포커스 트랩·복원 + `aria-labelledby` 제목 연결.
  * 세로보기(`useIsPortrait`)에서 `16:9` 가로 영상 재생 시 `aspect-[9/16]` 프레임 상하 레터박스 영역에 무음 블러 배경 영상을 동기화.
  * `useDoubleTapSeek` ±5초 탐색, `useFullscreen`(iOS 폴백 포함), 하단 시크바(`role="slider"`), 단축키(`Space`/`K`/`J`/`L`/`←`/`→`/`M`/`F`/`ESC`) 지원.
* **AdminModal:**
  * `useDialogFocus` 포커스 트랩·복원, 유효성 오류 필드에 `aria-invalid`/`aria-describedby`, 오류 메시지에 `role="alert" aria-live="assertive"` 적용.

---

## 6. 공통 훅 & 유틸리티 아키텍처

| 모듈 | 역할 | 사용처 |
|---|---|---|
| `src/hooks/useFullscreen.ts` | 네이티브 Fullscreen API + 미지원 환경(iOS Safari) `fixed inset-0` 폴백 전체화면 통합 | `ProgramMonitor`, `VideoModal` |
| `src/hooks/useDialogFocus.ts` | 모달 열림 시 초기 포커스 이동, `Tab`/`Shift+Tab` 트랩, `body` 스크롤 잠금, 닫힘 시 포커스 복원 | `VideoModal`, `AdminModal` |
| `src/hooks/useDoubleTapSeek.ts` | 좌우 32%/68% 더블탭 `±5초` 판정, 누적 시간 피드백 상태, 단일 탭 분리 | `ProgramMonitor`, `VideoModal` |
| `src/hooks/useIsPortrait.ts` | `matchMedia('(orientation: portrait)')` + `resize` 기반 세로 방향 감지 | `VideoModal` |
| `src/hooks/usePortfolioStore.ts` | `localStorage` 영속 CRUD 및 JSON 내보내기 | `App` |
| `src/hooks/useScrollDirection.ts` | 헤더 자동 숨김/표시용 스크롤 방향 감지 | `Header` |
| `src/components/SeekFeedbackOverlay.tsx` | `role="status" aria-live="polite"` 기반 `±5초` 탐색 피드백 UI | `ProgramMonitor`, `VideoModal` |
| `src/components/BrandMark.tsx` | `useId()` 기반 TK STUDIO 벡터 로고 컴포넌트 | `Header` |
| `src/utils/youtube.ts` | `getYoutubePreviewEmbedUrl(id, startSec)`, `isYoutubeOrigin`, `parseYoutubeMessage`, `initYoutubePlayerBridge`, `disableYoutubeCaptions`, `formatSMPTE`, `formatShortTime` | 전역 미디어 제어 |

---

## 7. YouTube Embed 제어 및 하이라이트 규격

1. **하이라이트 오프셋 (`previewStartSec`):**
   * `PortfolioItem.previewStartSec`가 지정된 장편 클립은 `getYoutubePreviewEmbedUrl(id, startSec)`에 `start` 쿼리를 전달해 `00:00` 노출 없이 하이라이트 시점부터 즉시 재생합니다.
   * 타임라인 스크럽(`seekSignal`), `±5초` 더블탭 탐색, `J` 재시작, 배경 블러 `iframe` 동기화 모두 `previewStartSec` 기준으로 오프셋을 계산·클램프합니다.
2. **네이티브 크롬 차단 & `650ms` 지연 `iframe` 노출:**
   * `controls=0`, `fs=0`, `rel=0`, `modestbranding=1`, `playsinline=1`, `iv_load_policy=3`, `enablejsapi=1`, `origin` + 수직 오버스캔 클리핑(`-top-[320px] h-[calc(100%+640px)]`, `pointer-events-none`).
   * `playerState === 1` 확인 후 `650ms` 뒤 `iframe`을 `opacity-100`으로 페이드인해 초기 로딩·네이티브 페이드를 가립니다.
3. **양방향 동기화 & 자막 강제 비활성화:**
   * `onLoad` 시 `listening` 핸드셰이크 최대 20회(`250ms` 간격) 재시도, `350ms` 명령 에코 가드.
   * `cc_load_policy=0` + `unloadModule('captions' | 'cc')` / `setOption(..., 'track', {})` 반복 전송.

---

## 8. 모션 · 웹접근성 · 썸네일 파이프라인

* **모션 규격:** 표준 감속 `[0.22, 1, 0.36, 1]`, 스프링 `{ stiffness: 460, damping: 36 }`, 모달 페이드 `0.18s` / 스케일 `0.22s`, 클립 전환 `iframe` 마운트 `150ms` 디바운스.
* **접근성 기준:**
  * `본문으로 건너뛰기` 스킵 링크(`#main-content`)
  * `@media (prefers-reduced-motion: reduce)` 전역 애니메이션·트랜지션 최소화
  * 전역 `:where(a, button, input, select, textarea, [tabindex]):focus-visible` 아웃라인 폴백
  * 장식용 `ThumbnailImage`(`alt=""`) 자동 `aria-hidden="true"` + `decoding="async"`
* **썸네일 파이프라인:** `public/thumbnails/*.webp` (32개, `cwebp -q 82`) 우선 로드 → `maxresdefault.jpg` → `sddefault.jpg` → `hqdefault.jpg` → 다크 플레이스홀더.

---

## 9. 다른 프로젝트 재사용 체크리스트

- [ ] `index.html`에 `Inter`, `Outfit`, `JetBrains Mono` 폰트, `bg-[#09090B] text-zinc-100`, 파비콘 세트, OG/Twitter/JSON-LD 적용
- [ ] `src/index.css`에 `@theme` 토큰, `.studio-workspace`(가로 `100dvh` + 세로 미니 타임라인 고정), `.studio-scroll`, `.scrollbar-none`, `prefers-reduced-motion` 복사
- [ ] 단일 포인트 컬러(`#E5484D`) 원칙 유지 (`ALL` 상태 등 비선택 영역 남용 금지)
- [ ] 공통 훅(`useFullscreen`, `useDialogFocus`, `useDoubleTapSeek`, `useIsPortrait`)으로 미디어·모달·접근성 로직 재사용
- [ ] 수치·타임코드 UI에 `font-mono tabular-nums`, 썸네일은 로컬 WebP 우선 + `ThumbnailImage` 폴백 적용
```

---

## `package.json`

```json
{
  "name": "tk-portfolio",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc -b --noEmit"
  },
  "dependencies": {
    "lucide-react": "^0.511.0",
    "motion": "^12.12.1",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.7",
    "@types/react": "^19.1.4",
    "@types/react-dom": "^19.1.5",
    "@vitejs/plugin-react": "^4.5.0",
    "tailwindcss": "^4.1.7",
    "typescript": "~5.8.3",
    "vite": "^6.3.5"
  }
}
```

---

## `vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

---

## `tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

---

## `tsconfig.app.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
```

---

## `tsconfig.node.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["vite.config.ts"]
}
```

---

## `index.html`

```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TK STUDIO — Video &amp; Motion Portfolio</title>
    <meta
      name="description"
      content="TK STUDIO — Digital Content Creator &amp; Motion Designer. 기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다. Production, Short Form, Video Journalist, Motion &amp; 2D 포트폴리오."
    />
    <meta
      name="keywords"
      content="TK STUDIO, 영상 포트폴리오, 모션 디자이너, 영상 편집, 콘텐츠 크리에이터, 숏폼, 2D 모션그래픽, Video Portfolio, Motion Designer"
    />
    <meta name="author" content="TK STUDIO" />
    <meta name="robots" content="index, follow" />
    <meta name="theme-color" content="#09090B" />
    <meta name="color-scheme" content="dark" />
    <meta name="application-name" content="TK STUDIO" />
    <meta name="apple-mobile-web-app-title" content="TK STUDIO" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />

    <!-- Dedicated Brand Icons & Favicons -->
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />

    <!-- Open Graph / Link Share Preview -->
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="ko_KR" />
    <meta property="og:site_name" content="TK STUDIO" />
    <meta property="og:title" content="TK STUDIO" />
    <meta
      property="og:description"
      content="Digital Content Creator &amp; Motion Designer — 기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다."
    />
    <meta property="og:image" content="/og-image.png" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="TK STUDIO 로고 및 영상·모션 포트폴리오" />

    <!-- Twitter / X Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="TK STUDIO" />
    <meta
      name="twitter:description"
      content="Digital Content Creator &amp; Motion Designer — 기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다."
    />
    <meta name="twitter:image" content="/og-image.png" />
    <meta name="twitter:image:alt" content="TK STUDIO 로고 및 영상·모션 포트폴리오" />

    <!-- Structured Data (JSON-LD) -->
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "name": "TK STUDIO — Video & Motion Portfolio",
        "description": "Digital Content Creator & Motion Designer. 기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다.",
        "inLanguage": "ko-KR",
        "mainEntity": {
          "@type": "Person",
          "name": "TK STUDIO",
          "jobTitle": "Digital Content Creator & Motion Designer",
          "image": "/icon-512.png",
          "sameAs": [
            "https://www.youtube.com/@biggam_couple/shorts",
            "https://www.instagram.com/biggam_couple/"
          ]
        }
      }
    </script>

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@500;600;700;800&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#09090B] text-zinc-100 antialiased selection:bg-[#E5484D]/30 selection:text-white">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## `public/site.webmanifest`

```json
{
  "name": "TK STUDIO — Video & Motion Portfolio",
  "short_name": "TK STUDIO",
  "description": "Digital Content Creator & Motion Designer. 기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#09090B",
  "theme_color": "#09090B",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

---

## `public/robots.txt`

```text
User-agent: *
Allow: /
```

---

## `public/favicon.svg`

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="tk-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#18181D" />
      <stop offset="100%" stop-color="#09090B" />
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#tk-bg)" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="2" />
  <!-- REC / Active Playhead Dot -->
  <circle cx="51.5" cy="13" r="3.25" fill="#E5484D" />
  <!-- Geometric TK Monogram -->
  <path d="M10 19H29.5V24.6H22.6V45H16.9V24.6H10V19Z" fill="#FAFAFA" />
  <path d="M32.5 19H38.2V30.1L46.9 19H53.8L43.9 31.4L54.4 45H47.2L38.2 33.1V45H32.5V19Z" fill="#FAFAFA" />
  <!-- Subtle NLE Timeline Bar -->
  <rect x="10" y="50.5" width="44" height="2.8" rx="1.4" fill="#FFFFFF" fill-opacity="0.14" />
  <rect x="10" y="50.5" width="18" height="2.8" rx="1.4" fill="#E5484D" />
</svg>
```

---

## `src/App.tsx`

```tsx
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Code2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { AdminModal, type AdminModalState } from './components/AdminModal';
import { Header } from './components/Header';
import { ProgramMonitor } from './components/ProgramMonitor';
import { SelectedWorksPanel } from './components/SelectedWorksPanel';
import { Timeline } from './components/Timeline';
import { VideoModal } from './components/VideoModal';
import { buildTimelineClips } from './data/portfolio';
import { usePortfolioStore } from './hooks/usePortfolioStore';
import type {
  PortfolioCategory,
  TimelineClip,
} from './types/portfolio';

export function App() {
  const {
    items,
    isCustomized,
    addItem,
    updateItem,
    deleteItem,
    resetItems,
    exportJson,
  } = usePortfolioStore();

  const [activeCategory, setActiveCategory] =
    useState<PortfolioCategory>('all');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [modalClip, setModalClip] = useState<TimelineClip | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminModal, setAdminModal] = useState<AdminModalState>(null);
  const [viewedClipIds, setViewedClipIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [restartSignal, setRestartSignal] = useState(0);
  const [seekSignal, setSeekSignal] = useState(0);

  const wasPlayingBeforeModalRef = useRef(true);

  // Keep all clips at their fixed master timeline positions regardless of category filter
  const { clips: allClips, totalDuration } = useMemo(
    () => buildTimelineClips('all', items),
    [items],
  );

  // Enabled clips for the currently selected track (or all tracks)
  const activeClips = useMemo(
    () =>
      activeCategory === 'all'
        ? allClips
        : allClips.filter((clip) => clip.category === activeCategory),
    [allClips, activeCategory],
  );

  // Keep currentTime aligned to an enabled clip when items or activeCategory change
  useEffect(() => {
    if (activeClips.length === 0) return;
    setCurrentTime((prev) => {
      const inEnabled = activeClips.some(
        (clip) => prev >= clip.startSec && prev < clip.endSec,
      );
      return inEnabled ? prev : activeClips[0].startSec + 0.01;
    });
  }, [activeClips]);

  // Derive active clip from current playhead position among enabled clips
  const activeClip = useMemo<TimelineClip | null>(() => {
    if (activeClips.length === 0) return null;
    const found = activeClips.find(
      (clip) => currentTime >= clip.startSec && currentTime < clip.endSec,
    );
    return found ?? activeClips[0];
  }, [activeClips, currentTime]);

  // Record viewed clips whenever activeClip or modalClip changes
  useEffect(() => {
    const idsToMark = [activeClip?.id, modalClip?.id].filter(
      (id): id is string => Boolean(id),
    );
    if (idsToMark.length === 0) return;
    setViewedClipIds((prev) => {
      if (idsToMark.every((id) => prev.has(id))) return prev;
      const next = new Set(prev);
      for (const id of idsToMark) {
        next.add(id);
      }
      return next;
    });
  }, [activeClip?.id, modalClip?.id]);

  const activeClipIndex = useMemo(() => {
    if (!activeClip) return -1;
    return activeClips.findIndex((clip) => clip.id === activeClip.id);
  }, [activeClips, activeClip]);

  const lastActiveClipId =
    activeClips.length > 0 ? activeClips[activeClips.length - 1].id : null;
  const hasViewedLastClip = Boolean(
    lastActiveClipId && viewedClipIds.has(lastActiveClipId),
  );

  const activeClipDuration = activeClip
    ? Math.max(0.001, activeClip.endSec - activeClip.startSec)
    : 0;
  const activeClipElapsed = activeClip
    ? Math.max(0, currentTime - activeClip.startSec)
    : 0;
  const previewRestartThreshold = Math.min(3, activeClipDuration / 2);
  const isPastPreviewRestart =
    Boolean(activeClip) && activeClipElapsed >= previewRestartThreshold;

  const canGoPrevPreviewClip =
    activeClips.length > 1 && (activeClipIndex > 0 || hasViewedLastClip);
  const canPrevClip = isPastPreviewRestart || canGoPrevPreviewClip;
  const canNextClip = activeClips.length > 1;

  const modalClipIndex = useMemo(() => {
    if (!modalClip) return -1;
    return activeClips.findIndex((clip) => clip.id === modalClip.id);
  }, [activeClips, modalClip]);

  const canGoPrevModalClip =
    activeClips.length > 1 && (modalClipIndex > 0 || hasViewedLastClip);
  const canNextModalClip = activeClips.length > 1;

  // Continuous timeline playhead clock (skips disabled tracks when a single track is soloed)
  useEffect(() => {
    if (!isPlaying || modalClip || adminModal || activeClips.length === 0) {
      return;
    }

    let frameId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const deltaSec = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      setCurrentTime((prev) => {
        const next = prev + deltaSec;
        const insideActive = activeClips.some(
          (clip) => next >= clip.startSec && next < clip.endSec,
        );
        if (insideActive) {
          return next;
        }
        const upcoming = activeClips.find((clip) => clip.startSec >= next - 0.001);
        return (upcoming ?? activeClips[0]).startSec + 0.001;
      });
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, modalClip, adminModal, activeClips]);

  const handleSelectCategory = useCallback(
    (category: PortfolioCategory) => {
      setActiveCategory(category);
      if (category === 'all') {
        return;
      }
      const targetClips = allClips.filter((clip) => clip.category === category);
      if (targetClips.length > 0) {
        setCurrentTime((prev) => {
          const alreadyInTrack = targetClips.some(
            (clip) => prev >= clip.startSec && prev < clip.endSec,
          );
          return alreadyInTrack ? prev : targetClips[0].startSec + 0.01;
        });
        setIsPlaying(true);
      } else {
        setCurrentTime(0);
      }
    },
    [allClips],
  );

  const handleSeek = useCallback(
    (timeSec: number) => {
      if (activeClips.length === 0) return;
      const clamped = Math.min(
        Math.max(0, timeSec),
        Math.max(0, totalDuration - 0.01),
      );

      // If seeking within an enabled clip, jump directly there;
      // otherwise snap to the nearest enabled clip when a track is soloed.
      const directClip = activeClips.find(
        (clip) => clamped >= clip.startSec && clamped < clip.endSec,
      );

      if (directClip) {
        setCurrentTime(clamped);
      } else {
        let nearest = activeClips[0];
        let minDist = Infinity;
        for (const clip of activeClips) {
          const dist = Math.min(
            Math.abs(clamped - clip.startSec),
            Math.abs(clamped - clip.endSec),
          );
          if (dist < minDist) {
            minDist = dist;
            nearest = clip;
          }
        }
        setCurrentTime(nearest.startSec + 0.01);
      }
      setSeekSignal((prev) => prev + 1);
      setIsPlaying(true);
    },
    [activeClips, totalDuration],
  );

  const handleMonitorSeekTime = useCallback(
    (timeSec: number) => {
      const clamped = Math.min(
        Math.max(0, timeSec),
        Math.max(0, totalDuration - 0.01),
      );
      setCurrentTime(clamped);
    },
    [totalDuration],
  );

  const handleSelectClip = useCallback((clip: TimelineClip) => {
    setCurrentTime(clip.startSec + 0.01);
    setIsPlaying(true);
  }, []);

  const handleActivateClip = useCallback(
    (clip: TimelineClip, timeSec?: number) => {
      if (activeCategory !== 'all' && activeCategory !== clip.category) {
        setActiveCategory(clip.category);
      }
      const targetTime =
        typeof timeSec === 'number' &&
        timeSec >= clip.startSec &&
        timeSec < clip.endSec
          ? timeSec
          : clip.startSec + 0.01;
      setCurrentTime(targetTime);
      setSeekSignal((prev) => prev + 1);
      setIsPlaying(true);
    },
    [activeCategory],
  );

  const handleShuttle = useCallback(
    (direction: -1 | 1) => {
      if (activeClipIndex < 0 || !activeClip) return;

      if (direction === -1) {
        if (isPastPreviewRestart) {
          setCurrentTime(activeClip.startSec + 0.01);
          setRestartSignal((prev) => prev + 1);
          setIsPlaying(true);
          return;
        }
        if (activeClipIndex > 0) {
          setCurrentTime(activeClips[activeClipIndex - 1].startSec + 0.01);
          setIsPlaying(true);
          return;
        }
        if (activeClips.length > 1 && hasViewedLastClip) {
          setCurrentTime(activeClips[activeClips.length - 1].startSec + 0.01);
          setIsPlaying(true);
        }
        return;
      }

      if (activeClips.length <= 1) return;
      const nextIndex = (activeClipIndex + 1) % activeClips.length;
      setCurrentTime(activeClips[nextIndex].startSec + 0.01);
      setIsPlaying(true);
    },
    [
      activeClips,
      activeClip,
      activeClipIndex,
      isPastPreviewRestart,
      hasViewedLastClip,
    ],
  );

  const handleModalShuttle = useCallback(
    (direction: -1 | 1) => {
      if (modalClipIndex < 0 || activeClips.length <= 1) return;

      if (direction === -1) {
        let prevIndex = -1;
        if (modalClipIndex > 0) {
          prevIndex = modalClipIndex - 1;
        } else if (hasViewedLastClip) {
          prevIndex = activeClips.length - 1;
        }
        if (prevIndex < 0) return;
        const prevClip = activeClips[prevIndex];
        setCurrentTime(prevClip.startSec + 0.01);
        setModalClip(prevClip);
        return;
      }

      const nextIndex = (modalClipIndex + 1) % activeClips.length;
      const nextClip = activeClips[nextIndex];
      setCurrentTime(nextClip.startSec + 0.01);
      setModalClip(nextClip);
    },
    [activeClips, modalClipIndex, hasViewedLastClip],
  );

  const handleOpenModal = useCallback(
    (clip: TimelineClip) => {
      wasPlayingBeforeModalRef.current = isPlaying;
      setCurrentTime(clip.startSec + 0.01);
      setModalClip(clip);
    },
    [isPlaying],
  );

  const handleCloseModal = useCallback(() => {
    setModalClip(null);
    setIsPlaying(wasPlayingBeforeModalRef.current);
  }, []);

  const handleCloseAdminModal = useCallback(() => {
    setAdminModal(null);
  }, []);

  const handleDeleteProject = useCallback(
    (id: string) => {
      deleteItem(id);
    },
    [deleteItem],
  );

  // NLE Keyboard Shortcuts: Space / K (Play/Pause), J (Prev), L (Next), Ctrl/Cmd+Shift+A (Admin)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        setIsAdmin((prev) => !prev);
        return;
      }

      if (modalClip || adminModal) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) {
          setIsPlaying((prev) => !prev);
        }
      } else if (event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!event.repeat) {
          setIsPlaying((prev) => !prev);
        }
      } else if (event.key.toLowerCase() === 'j') {
        event.preventDefault();
        handleShuttle(-1);
      } else if (event.key.toLowerCase() === 'l') {
        event.preventDefault();
        handleShuttle(1);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [modalClip, adminModal, handleShuttle]);

  return (
    <div
      id="top"
      className="studio-shell bg-[#09090B] text-zinc-100"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-zinc-100 focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:font-semibold focus:text-zinc-950 focus:shadow-lg"
      >
        본문으로 건너뛰기
      </a>

      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        totalCount={activeClips.length}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="studio-main mx-auto w-full max-w-[1600px] px-3 pb-10 pt-32 focus:outline-none sm:px-5 md:pt-20"
      >
        {/* Compact Positioning Strip — Work-First */}
        <div className="studio-positioning-strip mb-2.5 flex shrink-0 flex-wrap items-center justify-between gap-2 px-0.5">
          <p className="text-xs text-zinc-400 sm:text-sm">
            <span className="font-medium text-zinc-200">
              Digital Content Creator &amp; Motion Designer
            </span>
            <span className="mx-2 text-zinc-700">|</span>
            <span>
              기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다.
            </span>
          </p>
        </div>

        {/* Local Admin Mode Bar (visible only when toggled on) */}
        <AnimatePresence>
          {isAdmin && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 12 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5484D]/35 bg-[#141012] px-3.5 py-2 font-mono text-[11px]">
                <div className="flex items-center gap-2 text-zinc-200">
                  <span className="h-2 w-2 rounded-full bg-[#E5484D]" />
                  <span>LOCAL ADMIN MODE</span>
                  {isCustomized && (
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300">
                      localStorage active
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAdminModal({ type: 'add' })}
                    className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2.5 py-1 font-semibold text-zinc-950 transition-colors hover:bg-white"
                  >
                    <Plus className="h-3 w-3" />
                    Add Project
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAdminModal({ type: 'export', json: exportJson() })
                    }
                    className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <Code2 className="h-3 w-3" />
                    Export JSON
                  </button>
                  {isCustomized && (
                    <button
                      type="button"
                      onClick={resetItems}
                      className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsAdmin(false)}
                    className="rounded border border-white/10 px-2.5 py-1 text-zinc-400 transition-colors hover:text-white"
                  >
                    Exit
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Studio Workspace:
            Left = Program Monitor + 4-Track Timeline
            Right (Wide Desktop & Mobile Landscape) / Bottom (Portrait & Narrow) = Selected Works */}
        <div className="studio-workspace">
          <div className="studio-main-col">
            <ProgramMonitor
              activeClip={activeClip}
              currentTime={currentTime}
              totalDuration={totalDuration}
              isPlaying={isPlaying}
              canPrevClip={canPrevClip}
              canNextClip={canNextClip}
              isPrevRestart={isPastPreviewRestart}
              restartSignal={restartSignal}
              seekSignal={seekSignal}
              onSeekTime={handleMonitorSeekTime}
              onSetPlaying={setIsPlaying}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
              onPrevClip={() => handleShuttle(-1)}
              onNextClip={() => handleShuttle(1)}
              onOpenModal={handleOpenModal}
            />

            <Timeline
              clips={allClips}
              totalDuration={totalDuration}
              currentTime={currentTime}
              activeClipId={activeClip?.id ?? null}
              activeCategory={activeCategory}
              onSelectCategory={handleSelectCategory}
              onActivateClip={handleActivateClip}
              onSeek={handleSeek}
              onOpenModal={handleOpenModal}
            />
          </div>

          <div className="studio-bin-slot">
            <SelectedWorksPanel
              clips={activeClips}
              activeClipId={activeClip?.id ?? null}
              activeCategory={activeCategory}
              isAdmin={isAdmin}
              onSelectClip={handleSelectClip}
              onAddProject={() => setAdminModal({ type: 'add' })}
              onEditProject={(clip) =>
                setAdminModal({ type: 'edit', item: clip })
              }
              onDeleteProject={handleDeleteProject}
            />
          </div>
        </div>
      </main>

      {/* Minimal Footer — Channels, Copyright, and subtle Local Admin toggle */}
      <footer className="shrink-0 border-t border-white/8 bg-[#09090B]">
        <div className="studio-footer-inner mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 px-3 py-6 text-xs text-zinc-500 sm:flex-row sm:px-5">
          <p className="studio-footer-copy font-mono text-[11px]">
            © 2026 TK Studio. All rights reserved.
          </p>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <a
              href="https://www.youtube.com/@biggam_couple/shorts"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TK Studio YouTube Channel"
              title="YouTube"
              className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-white/8 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-current"
                aria-hidden="true"
              >
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/biggam_couple/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TK Studio Instagram"
              title="Instagram"
              className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-white/8 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 fill-current"
                aria-hidden="true"
              >
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </a>
            <button
              type="button"
              onClick={() => setIsAdmin((prev) => !prev)}
              aria-pressed={isAdmin}
              aria-label="Local Admin Mode"
              title="Local Admin Mode (Ctrl/Cmd + Shift + A)"
              className={`inline-flex h-5 w-5 items-center justify-center rounded transition-colors ${
                isAdmin
                  ? 'bg-[#E5484D]/15 text-[#E5484D]'
                  : 'text-zinc-600 hover:text-zinc-300'
              }`}
            >
              <SlidersHorizontal className="h-2.5 w-2.5" />
            </button>
          </div>
        </div>
      </footer>

      <VideoModal
        clip={modalClip}
        canGoPrevClip={canGoPrevModalClip}
        canNextClip={canNextModalClip}
        onPrevClip={() => handleModalShuttle(-1)}
        onNextClip={() => handleModalShuttle(1)}
        onClose={handleCloseModal}
      />
      <AdminModal
        state={adminModal}
        onClose={handleCloseAdminModal}
        onSaveAdd={addItem}
        onSaveEdit={updateItem}
      />
    </div>
  );
}

export default App;
```

---

## `src/components/AdminModal.tsx`

```tsx
import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Download, X } from 'lucide-react';
import { TRACKS } from '../data/portfolio';
import { useDialogFocus } from '../hooks/useDialogFocus';
import type {
  PortfolioItem,
  TrackCategory,
  VideoAspect,
} from '../types/portfolio';
import { extractYoutubeId, isYoutubeShortsUrl } from '../utils/youtube';

export type AdminModalState =
  | { type: 'add' }
  | { type: 'edit'; item: PortfolioItem }
  | { type: 'export'; json: string }
  | null;

interface AdminModalProps {
  state: AdminModalState;
  onClose: () => void;
  onSaveAdd: (item: Omit<PortfolioItem, 'id'>) => void;
  onSaveEdit: (item: PortfolioItem) => void;
}

const EMPTY_FORM = {
  title: '',
  client: 'TK Studio',
  role: '기획 · 촬영 · 편집',
  year: String(new Date().getFullYear()),
  category: 'production' as TrackCategory,
  aspect: '16:9' as VideoAspect,
  youtubeInput: '',
  localThumbnail: '',
  previewDuration: '8',
  runtimeLabel: '16:9',
  description: '',
  moreUrl: '',
  moreLabel: '',
};

export function AdminModal({
  state,
  onClose,
  onSaveAdd,
  onSaveEdit,
}: AdminModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const youtubeErrorId = useId();
  const [form, setForm] = useState(EMPTY_FORM);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useDialogFocus(Boolean(state), dialogRef);

  // Reset form only when modal state identity changes (not on onClose re-renders)
  useEffect(() => {
    if (!state) return;

    if (state.type === 'edit') {
      const { item } = state;
      setForm({
        title: item.title,
        client: item.client,
        role: item.role,
        year: item.year,
        category: item.category,
        aspect: item.aspect,
        youtubeInput: item.youtubeId,
        localThumbnail: item.localThumbnail ?? '',
        previewDuration: String(item.previewDuration),
        runtimeLabel: item.runtimeLabel,
        description: item.description,
        moreUrl: item.moreUrl ?? '',
        moreLabel: item.moreLabel ?? '',
      });
    } else if (state.type === 'add') {
      setForm(EMPTY_FORM);
    }

    setCopied(false);
    setErrorMessage(null);
  }, [state]);

  // Escape key handler (body scroll lock & focus trap handled by useDialogFocus)
  useEffect(() => {
    if (!state) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [state, onClose]);

  const parsedYoutubeId = extractYoutubeId(form.youtubeInput);
  const hasInvalidYoutubeInput =
    form.youtubeInput.trim().length > 0 && !parsedYoutubeId;

  const handleYoutubeInputChange = (value: string) => {
    const shorts = isYoutubeShortsUrl(value);
    setErrorMessage(null);
    setForm((prev) => ({
      ...prev,
      youtubeInput: value,
      aspect: shorts ? '9:16' : prev.aspect,
      category: shorts ? 'short-form' : prev.category,
      runtimeLabel: shorts && prev.runtimeLabel === '16:9' ? '9:16' : prev.runtimeLabel,
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!state || state.type === 'export') return;
    if (!form.title.trim()) {
      setErrorMessage('프로젝트 제목을 입력해 주세요.');
      return;
    }
    if (!parsedYoutubeId) {
      setErrorMessage('유효한 YouTube URL 또는 11자리 영상 ID를 입력해 주세요.');
      return;
    }

    const payload: Omit<PortfolioItem, 'id'> = {
      title: form.title.trim(),
      client: form.client.trim() || 'TK Studio',
      role: form.role.trim() || '기획 · 편집',
      year: form.year.trim() || String(new Date().getFullYear()),
      category: form.category,
      aspect: form.aspect,
      youtubeId: parsedYoutubeId,
      localThumbnail: form.localThumbnail.trim() || undefined,
      previewDuration: Math.max(2, Number(form.previewDuration) || 8),
      runtimeLabel: form.runtimeLabel.trim() || form.aspect,
      description: form.description.trim(),
      moreUrl: form.moreUrl.trim() || undefined,
      moreLabel: form.moreLabel.trim() || undefined,
    };

    if (state.type === 'edit') {
      onSaveEdit({ ...payload, id: state.item.id });
    } else {
      onSaveAdd(payload);
    }
    onClose();
  };

  const handleCopyJson = async () => {
    if (!state || state.type !== 'export') return;
    try {
      await navigator.clipboard.writeText(state.json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadJson = () => {
    if (!state || state.type !== 'export') return;
    const blob = new Blob([state.json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tk-portfolio-items.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {state && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#111113] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#E5484D]">
                  LOCAL ADMIN MODE · localStorage
                </p>
                <h2
                  id={titleId}
                  className="font-display text-base font-semibold text-white"
                >
                  {state.type === 'export'
                    ? 'Export Portfolio JSON'
                    : state.type === 'edit'
                      ? 'Edit Project'
                      : 'Add New Project'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin modal"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-white/5 text-zinc-300 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            {state.type === 'export' ? (
              <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
                <p className="text-xs text-zinc-400">
                  현재 브라우저 <code className="font-mono text-zinc-200">localStorage</code>에
                  저장된 포트폴리오 항목입니다. JSON을 복사하거나 다운로드해{' '}
                  <code className="font-mono text-zinc-200">src/data/portfolio.ts</code>에
                  반영할 수 있습니다.
                </p>
                <pre className="studio-scroll min-h-[260px] flex-1 overflow-auto rounded-lg border border-white/10 bg-[#09090B] p-3 font-mono text-[11px] leading-relaxed text-zinc-200">
                  {state.json}
                </pre>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#18181B] px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download .json
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy JSON
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="studio-scroll flex-1 space-y-3.5 overflow-y-auto p-4 text-xs"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Title *
                    </span>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="예: 기획·촬영·편집 단독 진행"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        YouTube URL or Video ID *
                      </span>
                      {parsedYoutubeId && (
                        <span className="font-mono text-[10px] text-zinc-400">
                          ID: <strong className="text-zinc-200">{parsedYoutubeId}</strong>
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      aria-invalid={hasInvalidYoutubeInput}
                      aria-describedby={
                        hasInvalidYoutubeInput ? youtubeErrorId : undefined
                      }
                      value={form.youtubeInput}
                      onChange={(e) => handleYoutubeInputChange(e.target.value)}
                      placeholder="https://youtu.be/... 또는 https://youtube.com/shorts/... 또는 ID"
                      className={`w-full rounded-md border bg-[#09090B] px-3 py-2 font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none ${
                        hasInvalidYoutubeInput
                          ? 'border-[#E5484D]/70 focus:border-[#E5484D]'
                          : 'border-white/12 focus:border-white/35'
                      }`}
                    />
                    {hasInvalidYoutubeInput && (
                      <p
                        id={youtubeErrorId}
                        role="alert"
                        className="font-mono text-[10px] text-[#E5484D]"
                      >
                        유효한 YouTube URL 또는 11자리 영상 ID 형식이 아닙니다.
                      </p>
                    )}
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Track Category
                    </span>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value as TrackCategory,
                        }))
                      }
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 focus:border-white/35 focus:outline-none"
                    >
                      {TRACKS.map((track) => (
                        <option key={track.id} value={track.id}>
                          {track.code} · {track.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Aspect Ratio
                    </span>
                    <select
                      value={form.aspect}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          aspect: e.target.value as VideoAspect,
                        }))
                      }
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 focus:border-white/35 focus:outline-none"
                    >
                      <option value="16:9">16:9 (Landscape)</option>
                      <option value="9:16">9:16 (Shorts / Vertical)</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Role
                    </span>
                    <input
                      type="text"
                      value={form.role}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, role: e.target.value }))
                      }
                      placeholder="기획 · 촬영 · 편집"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Client / Channel
                    </span>
                    <input
                      type="text"
                      value={form.client}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, client: e.target.value }))
                      }
                      placeholder="TK Studio"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Year
                    </span>
                    <input
                      type="text"
                      value={form.year}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, year: e.target.value }))
                      }
                      placeholder="2026"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Timeline Preview (sec)
                    </span>
                    <input
                      type="number"
                      min={2}
                      max={60}
                      value={form.previewDuration}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          previewDuration: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Local / Custom Thumbnail URL (Optional — falls back to YouTube)
                    </span>
                    <input
                      type="text"
                      value={form.localThumbnail}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          localThumbnail: e.target.value,
                        }))
                      }
                      placeholder="/thumbnails/custom-thumb.webp"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Description
                    </span>
                    <textarea
                      rows={2}
                      value={form.description}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="기획 의도 및 제작 설명"
                      className="w-full resize-none rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      More Archive URL (Optional)
                    </span>
                    <input
                      type="url"
                      value={form.moreUrl}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, moreUrl: e.target.value }))
                      }
                      placeholder="https://youtube.com/playlist?list=..."
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      More Archive Label (Optional)
                    </span>
                    <input
                      type="text"
                      value={form.moreLabel}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          moreLabel: e.target.value,
                        }))
                      }
                      placeholder="재생목록 더보기"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>
                </div>

                {errorMessage && (
                  <p
                    role="alert"
                    aria-live="assertive"
                    className="rounded-md border border-[#E5484D]/40 bg-[#E5484D]/10 px-3 py-2 font-mono text-[11px] text-[#E5484D]"
                  >
                    {errorMessage}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md border border-white/12 bg-white/5 px-3.5 py-1.5 font-mono text-xs text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-zinc-100 px-4 py-1.5 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
                  >
                    {state.type === 'edit' ? 'Save Changes' : 'Add Project'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

---

## `src/components/BrandMark.tsx`

```tsx
import { useId } from 'react';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#18181D" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill={`url(#${gradientId})`}
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="2.5"
      />
      <circle cx="51.5" cy="13" r="3.25" fill="#E5484D" />
      <path d="M10 19H29.5V24.6H22.6V45H16.9V24.6H10V19Z" fill="#FAFAFA" />
      <path
        d="M32.5 19H38.2V30.1L46.9 19H53.8L43.9 31.4L54.4 45H47.2L38.2 33.1V45H32.5V19Z"
        fill="#FAFAFA"
      />
      <rect
        x="10"
        y="50.5"
        width="44"
        height="2.8"
        rx="1.4"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />
      <rect
        x="10"
        y="50.5"
        width="18"
        height="2.8"
        rx="1.4"
        fill="#E5484D"
      />
    </svg>
  );
}
```

---

## `src/components/Header.tsx`

```tsx
import { useCallback } from 'react';
import { motion } from 'motion/react';
import { CATEGORY_OPTIONS } from '../data/portfolio';
import { useScrollDirection } from '../hooks/useScrollDirection';
import type { PortfolioCategory } from '../types/portfolio';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  activeCategory: PortfolioCategory;
  onSelectCategory: (category: PortfolioCategory) => void;
  totalCount: number;
}

const MOBILE_SHORT_LABELS: Record<PortfolioCategory, string> = {
  all: 'All',
  production: 'Prod',
  'short-form': 'Short',
  'video-journalist': 'VJ',
  'motion-2d': '2D',
};

export function Header({
  activeCategory,
  onSelectCategory,
  totalCount,
}: HeaderProps) {
  const { hidden, atTop } = useScrollDirection({ threshold: 10, topOffset: 56 });

  const handleTabKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex = -1;
      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % CATEGORY_OPTIONS.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex =
          (index - 1 + CATEGORY_OPTIONS.length) % CATEGORY_OPTIONS.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = CATEGORY_OPTIONS.length - 1;
      }
      if (nextIndex < 0) return;

      event.preventDefault();
      onSelectCategory(CATEGORY_OPTIONS[nextIndex].id);
      const tablist = event.currentTarget.closest('[role="tablist"]');
      const tabs = tablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      tabs?.[nextIndex]?.focus();
    },
    [onSelectCategory],
  );

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={`studio-header fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${
        atTop
          ? 'border-white/8 bg-[#09090B]/85 backdrop-blur-md'
          : 'border-white/12 bg-[#09090B]/92 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-1.5 px-3 py-1.5 sm:px-5 md:flex-row md:items-center md:justify-between md:py-3">
        <div className="flex items-center justify-between gap-3">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-zinc-100 transition-opacity hover:opacity-85"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md">
              <BrandMark className="h-7 w-7" />
            </span>
            <span className="font-display text-sm font-bold tracking-tight sm:text-base">
              TK STUDIO
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-widest text-zinc-500 sm:inline">
              // TIMELINE
            </span>
          </a>

          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 md:hidden">
            {totalCount} CLIPS
          </span>
        </div>

        {/* Desktop: single horizontal pill bar */}
        <nav aria-label="Portfolio categories" className="hidden md:block">
          <div
            role="tablist"
            aria-label="트랙 카테고리 필터"
            className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#111113] p-1"
          >
            {CATEGORY_OPTIONS.map((option, index) => {
              const isActive = activeCategory === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  onClick={() =>
                    onSelectCategory(
                      option.id !== 'all' && isActive ? 'all' : option.id,
                    )
                  }
                  className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-category-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-md bg-zinc-100"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {option.code && (
                      <span
                        className={`font-mono text-[10px] ${
                          isActive ? 'text-zinc-600' : 'text-zinc-500'
                        }`}
                      >
                        {option.code}
                      </span>
                    )}
                    <span>{option.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Mobile: single-row at-a-glance pill bar without scrollbar */}
        <nav aria-label="Portfolio categories mobile" className="md:hidden">
          <div
            role="tablist"
            aria-label="모바일 트랙 카테고리 필터"
            className="scrollbar-none grid grid-cols-[auto_repeat(4,minmax(0,1fr))] items-center gap-1 overflow-x-auto rounded-lg border border-white/10 bg-[#111113] p-0.5"
          >
            {CATEGORY_OPTIONS.map((option, index) => {
              const isActive = activeCategory === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  title={option.code ? `${option.code} ${option.label}` : option.label}
                  onClick={() =>
                    onSelectCategory(
                      option.id !== 'all' && isActive ? 'all' : option.id,
                    )
                  }
                  className={`inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium leading-none transition-colors sm:px-2.5 sm:text-[11px] ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {option.code && (
                    <span
                      className={`shrink-0 font-mono text-[9px] sm:text-[10px] ${
                        isActive ? 'text-zinc-600' : 'text-zinc-500'
                      }`}
                    >
                      {option.code}
                    </span>
                  )}
                  <span className="truncate sm:hidden">
                    {MOBILE_SHORT_LABELS[option.id]}
                  </span>
                  <span className="hidden truncate sm:inline">{option.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </motion.header>
  );
}
```

---

## `src/components/ProgramMonitor.tsx`

```tsx
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SquarePlay,
  VolumeX,
} from 'lucide-react';
import { useDoubleTapSeek } from '../hooks/useDoubleTapSeek';
import { useFullscreen } from '../hooks/useFullscreen';
import type { TimelineClip } from '../types/portfolio';
import {
  disableYoutubeCaptions,
  formatSMPTE,
  getYoutubePreviewEmbedUrl,
  initYoutubePlayerBridge,
  isYoutubeOrigin,
  parseYoutubeMessage,
  sendYoutubeCommand,
} from '../utils/youtube';
import { SeekFeedbackOverlay } from './SeekFeedbackOverlay';
import { ThumbnailImage } from './ThumbnailImage';

interface ProgramMonitorProps {
  activeClip: TimelineClip | null;
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  canPrevClip: boolean;
  canNextClip: boolean;
  isPrevRestart: boolean;
  restartSignal: number;
  seekSignal: number;
  onSeekTime: (timeSec: number) => void;
  onSetPlaying: (playing: boolean) => void;
  onTogglePlay: () => void;
  onPrevClip: () => void;
  onNextClip: () => void;
  onOpenModal: (clip: TimelineClip) => void;
}

const EXTERNAL_SYNC_GUARD_MS = 350;
const BRIDGE_HANDSHAKE_INTERVAL_MS = 250;
const BRIDGE_HANDSHAKE_MAX_ATTEMPTS = 20;
const IDLE_HIDE_MS = 2500;
const IFRAME_REVEAL_DELAY_MS = 650;
const RESUME_COVER_HOLD_MS = 1200;

export function ProgramMonitor({
  activeClip,
  currentTime,
  totalDuration,
  isPlaying,
  canPrevClip,
  canNextClip,
  isPrevRestart,
  restartSignal,
  seekSignal,
  onSeekTime,
  onSetPlaying,
  onTogglePlay,
  onPrevClip,
  onNextClip,
  onOpenModal,
}: ProgramMonitorProps) {
  const playerStageRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const bgIframeRef = useRef<HTMLIFrameElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const currentTimeRef = useRef(currentTime);
  const activeClipRef = useRef(activeClip);
  const hasStartedRef = useRef(false);
  const lastCommandAtRef = useRef(0);
  const lastSyncedFromYoutubeRef = useRef<boolean | null>(null);
  const bridgeConnectedRef = useRef(false);
  const handshakeTimerRef = useRef<number | null>(null);
  const youtubeTimeRef = useRef(0);
  const youtubeDurationRef = useRef(0);
  const lastYoutubeInfoAtRef = useRef(0);

  const hideOverlayTimerRef = useRef<number | null>(null);
  const iframeRevealTimerRef = useRef<number | null>(null);
  const nativeCoverUntilRef = useRef(0);
  const lastYoutubeStateRef = useRef<number | null>(null);
  const awaitingPlayConfirmRef = useRef(false);
  const prevIsPlayingRef = useRef(isPlaying);
  const isKeyboardFocusRef = useRef(false);
  const isHoveringControlsRef = useRef(false);
  const isPointerInsideRef = useRef(false);

  const [isOverlayVisible, setIsOverlayVisible] = useState(!isPlaying);
  const [isIframeVisible, setIsIframeVisible] = useState(false);

  const {
    isFullscreen,
    isNativeFullscreen,
    isFallbackFullscreen,
    toggleFullscreen: handleToggleFullscreen,
    exitFullscreen,
  } = useFullscreen(playerStageRef);

  isPlayingRef.current = isPlaying;
  currentTimeRef.current = currentTime;
  activeClipRef.current = activeClip;

  const isYoutubeHoldingNativeUi = useCallback(() => {
    if (!isPlayingRef.current) return true;
    if (awaitingPlayConfirmRef.current) return true;
    if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) return true;
    return false;
  }, []);

  const stopHandshake = useCallback(() => {
    if (handshakeTimerRef.current !== null) {
      window.clearInterval(handshakeTimerRef.current);
      handshakeTimerRef.current = null;
    }
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideOverlayTimerRef.current !== null) {
      window.clearTimeout(hideOverlayTimerRef.current);
      hideOverlayTimerRef.current = null;
    }
  }, []);

  const clearIframeRevealTimer = useCallback(() => {
    if (iframeRevealTimerRef.current !== null) {
      window.clearTimeout(iframeRevealTimerRef.current);
      iframeRevealTimerRef.current = null;
    }
  }, []);

  const getRemainingNativeCoverMs = useCallback(() => {
    return Math.max(0, nativeCoverUntilRef.current - performance.now());
  }, []);

  const extendNativeCover = useCallback((holdMs = RESUME_COVER_HOLD_MS) => {
    const target = performance.now() + holdMs;
    if (target > nativeCoverUntilRef.current) {
      nativeCoverUntilRef.current = target;
    }
  }, []);

  const scheduleHideOverlay = useCallback(
    (delayMs = IDLE_HIDE_MS) => {
      clearHideTimer();
      const effectiveDelay = Math.max(delayMs, getRemainingNativeCoverMs());
      hideOverlayTimerRef.current = window.setTimeout(() => {
        if (
          isPlayingRef.current &&
          !isKeyboardFocusRef.current &&
          !isHoveringControlsRef.current
        ) {
          if (isYoutubeHoldingNativeUi()) {
            scheduleHideOverlay(Math.max(500, getRemainingNativeCoverMs()));
            return;
          }
          const remaining = getRemainingNativeCoverMs();
          if (remaining > 0) {
            scheduleHideOverlay(remaining);
            return;
          }
          setIsOverlayVisible(false);
        }
      }, effectiveDelay);
    },
    [clearHideTimer, getRemainingNativeCoverMs, isYoutubeHoldingNativeUi],
  );

  const hideOverlayRespectingNativeCover = useCallback(() => {
    if (
      !isPlayingRef.current ||
      isKeyboardFocusRef.current ||
      isHoveringControlsRef.current
    ) {
      return;
    }
    if (isYoutubeHoldingNativeUi()) {
      scheduleHideOverlay(Math.max(500, getRemainingNativeCoverMs()));
      return;
    }
    const remaining = getRemainingNativeCoverMs();
    if (remaining > 0) {
      scheduleHideOverlay(remaining);
      return;
    }
    clearHideTimer();
    setIsOverlayVisible(false);
  }, [
    clearHideTimer,
    getRemainingNativeCoverMs,
    isYoutubeHoldingNativeUi,
    scheduleHideOverlay,
  ]);

  const showOverlay = useCallback(
    (delayMs = IDLE_HIDE_MS) => {
      setIsOverlayVisible(true);
      if (
        !isPlayingRef.current ||
        isKeyboardFocusRef.current ||
        isHoveringControlsRef.current
      ) {
        clearHideTimer();
        return;
      }
      scheduleHideOverlay(delayMs);
    },
    [clearHideTimer, scheduleHideOverlay],
  );

  // Persist overlay when paused; hold briefly through native YouTube fade-out when resuming
  useEffect(() => {
    const resumed = !prevIsPlayingRef.current && isPlaying;
    prevIsPlayingRef.current = isPlaying;

    if (!isPlaying) {
      awaitingPlayConfirmRef.current = false;
      clearIframeRevealTimer();
      clearHideTimer();
      setIsOverlayVisible(true);
      return;
    }

    if (resumed) {
      if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) {
        awaitingPlayConfirmRef.current = true;
        extendNativeCover(RESUME_COVER_HOLD_MS);
        setIsOverlayVisible(true);
        if (!isKeyboardFocusRef.current && !isHoveringControlsRef.current) {
          scheduleHideOverlay(RESUME_COVER_HOLD_MS);
        }
      } else if (
        !isKeyboardFocusRef.current &&
        !isHoveringControlsRef.current &&
        !isPointerInsideRef.current
      ) {
        setIsOverlayVisible(false);
      } else if (
        isOverlayVisible &&
        !isKeyboardFocusRef.current &&
        !isHoveringControlsRef.current
      ) {
        scheduleHideOverlay(IDLE_HIDE_MS);
      }
      return;
    }

    if (
      isOverlayVisible &&
      !isKeyboardFocusRef.current &&
      !isHoveringControlsRef.current
    ) {
      scheduleHideOverlay(IDLE_HIDE_MS);
    }
  }, [
    isPlaying,
    isOverlayVisible,
    clearHideTimer,
    clearIframeRevealTimer,
    extendNativeCover,
    scheduleHideOverlay,
  ]);

  useEffect(() => {
    return () => {
      clearHideTimer();
      clearIframeRevealTimer();
      stopHandshake();
    };
  }, [clearHideTimer, clearIframeRevealTimer, stopHandshake]);

  // Debounce YouTube iframe mounting slightly so rapid timeline clicks/scrubbing stay smooth.
  const [debouncedClipId, setDebouncedClipId] = useState<string | null>(
    activeClip?.id ?? null,
  );

    const seekBySeconds = useCallback(
      (deltaSec: number) => {
        const now = performance.now();
        const clip = activeClipRef.current;
        const baseStartSec = clip?.previewStartSec ?? 0;
        const elapsed =
          isPlayingRef.current && lastYoutubeInfoAtRef.current > 0
            ? (now - lastYoutubeInfoAtRef.current) / 1000
            : 0;
        const baseSec = youtubeTimeRef.current + elapsed;
        const clipDur = clip ? clip.endSec - clip.startSec : 0;
        const maxEndByClip =
          clipDur > 0 ? baseStartSec + Math.max(0, clipDur - 0.1) : Infinity;
        const maxEndByYoutube =
          youtubeDurationRef.current > 0
            ? Math.max(0, youtubeDurationRef.current - 0.1)
            : Infinity;
        const upperBound = Math.min(maxEndByClip, maxEndByYoutube);
        const target = Number.isFinite(upperBound)
          ? Math.min(Math.max(baseStartSec, baseSec + deltaSec), upperBound)
          : Math.max(baseStartSec, baseSec + deltaSec);

        youtubeTimeRef.current = target;
        lastYoutubeInfoAtRef.current = now;
        lastCommandAtRef.current = now;
        sendYoutubeCommand(iframeRef.current, 'seekTo', [target, true]);
        sendYoutubeCommand(bgIframeRef.current, 'seekTo', [target, true]);
        if (clip) {
          onSeekTime(clip.startSec + Math.max(0, target - baseStartSec));
        }
      },
      [onSeekTime],
    );

    const handleStageSingleTap = useCallback(() => {
      onTogglePlay();
      showOverlay(IDLE_HIDE_MS);
    }, [onTogglePlay, showOverlay]);

    const {
      seekFeedback,
      handleStageClick,
      reset: resetDoubleTap,
    } = useDoubleTapSeek({
      onSeek: seekBySeconds,
      onSingleTap: handleStageSingleTap,
    });

    // Reset clip-level player state when active clip changes
    useEffect(() => {
      hasStartedRef.current = false;
      lastYoutubeStateRef.current = null;
      awaitingPlayConfirmRef.current = false;
      lastSyncedFromYoutubeRef.current = null;
      bridgeConnectedRef.current = false;
      youtubeTimeRef.current = activeClip?.previewStartSec ?? 0;
      youtubeDurationRef.current = 0;
      lastYoutubeInfoAtRef.current = 0;
      nativeCoverUntilRef.current = 0;
      resetDoubleTap();
      clearIframeRevealTimer();
      setIsIframeVisible(false);
      clearHideTimer();
      if (
        !isPlayingRef.current ||
        isPointerInsideRef.current ||
        isKeyboardFocusRef.current
      ) {
        setIsOverlayVisible(true);
      } else {
        setIsOverlayVisible(false);
      }
      stopHandshake();
      if (!activeClip) {
        setDebouncedClipId(null);
        return;
      }
      const timer = window.setTimeout(() => {
        setDebouncedClipId(activeClip.id);
      }, 150);
      return () => {
        window.clearTimeout(timer);
        clearIframeRevealTimer();
        stopHandshake();
      };
    }, [
      activeClip?.id,
      clearHideTimer,
      clearIframeRevealTimer,
      resetDoubleTap,
      stopHandshake,
    ]);

  const syncYoutubePlayback = useCallback(
    (playing: boolean) => {
      lastCommandAtRef.current = performance.now();
      if (playing) {
        if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) {
          awaitingPlayConfirmRef.current = true;
          extendNativeCover(RESUME_COVER_HOLD_MS);
        }
      } else {
        awaitingPlayConfirmRef.current = false;
      }
      sendYoutubeCommand(
        iframeRef.current,
        playing ? 'playVideo' : 'pauseVideo',
      );
      sendYoutubeCommand(
        bgIframeRef.current,
        playing ? 'playVideo' : 'pauseVideo',
      );
    },
    [extendNativeCover],
  );

  // Restart current YouTube preview to its highlight start when Prev triggers current-clip restart
  useEffect(() => {
    if (restartSignal === 0) return;
    const baseStartSec = activeClipRef.current?.previewStartSec ?? 0;
    lastCommandAtRef.current = performance.now();
    youtubeTimeRef.current = baseStartSec;
    lastYoutubeInfoAtRef.current = performance.now();
    extendNativeCover(RESUME_COVER_HOLD_MS);
    sendYoutubeCommand(iframeRef.current, 'seekTo', [baseStartSec, true]);
    sendYoutubeCommand(iframeRef.current, 'playVideo');
    sendYoutubeCommand(bgIframeRef.current, 'seekTo', [baseStartSec, true]);
    sendYoutubeCommand(bgIframeRef.current, 'playVideo');
    if (isPointerInsideRef.current || isKeyboardFocusRef.current) {
      showOverlay(IDLE_HIDE_MS);
    }
  }, [restartSignal, extendNativeCover, showOverlay]);

  // Sync timeline-initiated seek/scrub position directly into the YouTube preview player
  useEffect(() => {
    if (seekSignal === 0) return;
    const clip = activeClipRef.current;
    if (!clip) return;
    const baseStartSec = clip.previewStartSec ?? 0;
    const clipDuration = Math.max(0.5, clip.endSec - clip.startSec);
    const localOffset = Math.min(
      Math.max(0, currentTimeRef.current - clip.startSec),
      Math.max(0, clipDuration - 0.1),
    );
    const videoTarget = baseStartSec + localOffset;
    const now = performance.now();
    youtubeTimeRef.current = videoTarget;
    lastYoutubeInfoAtRef.current = now;
    lastCommandAtRef.current = now;
    sendYoutubeCommand(iframeRef.current, 'seekTo', [videoTarget, true]);
    sendYoutubeCommand(bgIframeRef.current, 'seekTo', [videoTarget, true]);
  }, [seekSignal]);

  const handleBgIframeLoad = useCallback(() => {
    const bgIframe = bgIframeRef.current;
    if (!bgIframe) return;
    const baseStartSec = activeClipRef.current?.previewStartSec ?? 0;
    if (!isPlayingRef.current) {
      sendYoutubeCommand(bgIframe, 'pauseVideo');
    } else if (youtubeTimeRef.current > baseStartSec + 0.25) {
      sendYoutubeCommand(bgIframe, 'seekTo', [youtubeTimeRef.current, true]);
    }
    window.setTimeout(() => disableYoutubeCaptions(bgIframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(bgIframeRef.current), 1500);
  }, []);

  const handleIframeLoad = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    bridgeConnectedRef.current = false;
    stopHandshake();

    let attempts = 0;
    const pingBridge = () => {
      const currentIframe = iframeRef.current;
      if (!currentIframe || bridgeConnectedRef.current) {
        stopHandshake();
        return;
      }
      attempts += 1;
      initYoutubePlayerBridge(currentIframe, 101);
      if (attempts >= BRIDGE_HANDSHAKE_MAX_ATTEMPTS) {
        stopHandshake();
      }
    };

    pingBridge();
    handshakeTimerRef.current = window.setInterval(
      pingBridge,
      BRIDGE_HANDSHAKE_INTERVAL_MS,
    );

    if (!isPlayingRef.current) {
      syncYoutubePlayback(false);
    }
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 1500);
  }, [stopHandshake, syncYoutubePlayback]);

  // Listen to YouTube player events (captions disable, seamless loop, fallback state sync)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isYoutubeOrigin(event.origin)) return;
      const win = iframeRef.current?.contentWindow;
      if (!win || event.source !== win) return;

      const data = parseYoutubeMessage(event.data);
      if (!data) return;

      if (!bridgeConnectedRef.current) {
        bridgeConnectedRef.current = true;
        stopHandshake();
      }

      const infoObj =
        typeof data.info === 'object' && data.info ? data.info : null;
      if (infoObj) {
        if (typeof infoObj.duration === 'number' && infoObj.duration > 0) {
          youtubeDurationRef.current = infoObj.duration;
        }
        if (typeof infoObj.currentTime === 'number') {
          youtubeTimeRef.current = infoObj.currentTime;
          lastYoutubeInfoAtRef.current = performance.now();
        }
      }

      const state =
        typeof data.info === 'number' ? data.info : infoObj?.playerState;

      if (
        data.event === 'onReady' ||
        data.event === 'initialDelivery' ||
        state === 3
      ) {
        disableYoutubeCaptions(iframeRef.current);
      }

      if (typeof state !== 'number') return;

      const prevYoutubeState = lastYoutubeStateRef.current;
      lastYoutubeStateRef.current = state;

      const withinCommandGuard =
        performance.now() - lastCommandAtRef.current < EXTERNAL_SYNC_GUARD_MS;

      if (state === 1) {
        const isInitialStart = !hasStartedRef.current;
        const resumedFromPause =
          hasStartedRef.current &&
          (prevYoutubeState === 2 || awaitingPlayConfirmRef.current);
        awaitingPlayConfirmRef.current = false;
        hasStartedRef.current = true;
        disableYoutubeCaptions(iframeRef.current);

        if (isInitialStart) {
          const clip = activeClipRef.current;
          if (clip) {
            const baseStartSec = clip.previewStartSec ?? 0;
            const initialOffset = Math.max(
              0,
              currentTimeRef.current - clip.startSec,
            );
            const targetVideoSec = baseStartSec + initialOffset;
            if (initialOffset > 0.5) {
              youtubeTimeRef.current = targetVideoSec;
              lastYoutubeInfoAtRef.current = performance.now();
              sendYoutubeCommand(iframeRef.current, 'seekTo', [
                targetVideoSec,
                true,
              ]);
              sendYoutubeCommand(bgIframeRef.current, 'seekTo', [
                targetVideoSec,
                true,
              ]);
            }
          }
          // Hold clean thumbnail briefly while YouTube's initial fade-in settles, then reveal playing iframe
          clearIframeRevealTimer();
          iframeRevealTimerRef.current = window.setTimeout(() => {
            if (isPlayingRef.current && lastYoutubeStateRef.current === 1) {
              setIsIframeVisible(true);
            }
          }, IFRAME_REVEAL_DELAY_MS);
        } else {
          clearIframeRevealTimer();
          setIsIframeVisible(true);
          if (resumedFromPause) {
            nativeCoverUntilRef.current =
              performance.now() + RESUME_COVER_HOLD_MS;
            if (!isKeyboardFocusRef.current && !isHoveringControlsRef.current) {
              scheduleHideOverlay(RESUME_COVER_HOLD_MS);
            }
          }
        }

        if (!withinCommandGuard && !isPlayingRef.current) {
          lastSyncedFromYoutubeRef.current = true;
          onSetPlaying(true);
        }
      } else if (state === 3 || state === -1 || state === 5) {
        if (!hasStartedRef.current) {
          clearIframeRevealTimer();
          setIsIframeVisible(false);
        }
      } else if (state === 2) {
        clearIframeRevealTimer();
        clearHideTimer();
        setIsOverlayVisible(true);
        if (
          !withinCommandGuard &&
          hasStartedRef.current &&
          isPlayingRef.current
        ) {
          lastSyncedFromYoutubeRef.current = false;
          onSetPlaying(false);
        }
      } else if (state === 0) {
        if (isPlayingRef.current) {
          const baseStartSec = activeClipRef.current?.previewStartSec ?? 0;
          sendYoutubeCommand(iframeRef.current, 'seekTo', [baseStartSec, true]);
          sendYoutubeCommand(bgIframeRef.current, 'seekTo', [baseStartSec, true]);
          syncYoutubePlayback(true);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [
    clearHideTimer,
    clearIframeRevealTimer,
    debouncedClipId,
    onSetPlaying,
    scheduleHideOverlay,
    stopHandshake,
    syncYoutubePlayback,
  ]);

  // Push app-initiated play/pause changes (overlay, Space/K, transport deck, timeline) to YouTube
  useEffect(() => {
    if (lastSyncedFromYoutubeRef.current === isPlaying) {
      lastSyncedFromYoutubeRef.current = null;
      return;
    }
    syncYoutubePlayback(isPlaying);
  }, [isPlaying, debouncedClipId, syncYoutubePlayback]);

  if (!activeClip) {
    return (
      <section
        aria-label="Program Monitor"
        className="overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            PGM MONITOR · NO SIGNAL
          </span>
        </div>
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-black text-zinc-500">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">
            NO CLIPS IN THIS TRACK
          </p>
          <p className="text-xs text-zinc-600">
            다른 카테고리를 선택하거나 로컬 관리자 모드에서 프로젝트를 추가해 주세요.
          </p>
        </div>
      </section>
    );
  }

  const isVertical = activeClip.aspect === '9:16';
  const showIframe = debouncedClipId === activeClip.id;
  const clipProgress = Math.min(
    100,
    Math.max(
      0,
      ((currentTime - activeClip.startSec) /
        Math.max(0.001, activeClip.endSec - activeClip.startSec)) *
        100,
    ),
  );
  const overlayShown = !isPlaying || isOverlayVisible;
  const prevTitle = isPrevRestart
    ? '처음부터 다시 재생 (J)'
    : '이전 클립 (J)';

  return (
    <section
      aria-label="Program Monitor"
      className="studio-monitor-card overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
    >
      {/* Top Broadcast Status Bar */}
      <div className="studio-monitor-topbar flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2 sm:px-4">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-200">
            <span
              className={`h-2 w-2 rounded-full ${
                isPlaying ? 'animate-pulse bg-[#E5484D]' : 'bg-zinc-600'
              }`}
            />
            PGM MONITOR
          </span>
          <span className="hidden h-3 w-px bg-white/10 sm:inline-block" />
          <span className="rounded bg-white/6 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
            {activeClip.trackCode} · {activeClip.trackLabel}
          </span>
          <span className="hidden rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline">
            {activeClip.aspect}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400">
            <VolumeX className="h-3 w-3 text-[#E5484D]" />
            <span>MUTED PREVIEW</span>
          </span>
        </div>
      </div>

      {/* Main Viewport: Custom Controller Overlay covering native YouTube center control */}
      <div
        ref={playerStageRef}
        role="region"
        aria-label={`${activeClip.title} 플레이어`}
        tabIndex={0}
        onFocus={(event) => {
          const isKeyboard =
            event.target instanceof HTMLElement &&
            event.target.matches(':focus-visible');
          isKeyboardFocusRef.current = isKeyboard;
          setIsOverlayVisible(true);
          if (
            isKeyboard ||
            !isPlayingRef.current ||
            isHoveringControlsRef.current
          ) {
            clearHideTimer();
          } else {
            scheduleHideOverlay(IDLE_HIDE_MS);
          }
        }}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
            return;
          }
          isKeyboardFocusRef.current = false;
          if (!isPointerInsideRef.current && !isHoveringControlsRef.current) {
            hideOverlayRespectingNativeCover();
          } else if (isPlayingRef.current && !isHoveringControlsRef.current) {
            scheduleHideOverlay(IDLE_HIDE_MS);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && isPlayingRef.current) {
            isKeyboardFocusRef.current = false;
            hideOverlayRespectingNativeCover();
            (document.activeElement as HTMLElement | null)?.blur();
            return;
          }
          if (
            event.key === 'Enter' &&
            event.target === event.currentTarget
          ) {
            event.preventDefault();
            onTogglePlay();
            showOverlay(IDLE_HIDE_MS);
            return;
          }
          if (event.key.toLowerCase() === 'f') {
            event.preventDefault();
            handleToggleFullscreen();
            showOverlay(IDLE_HIDE_MS);
            return;
          }
          if (
            event.key === 'Tab' ||
            event.key === 'ArrowLeft' ||
            event.key === 'ArrowRight'
          ) {
            isKeyboardFocusRef.current = true;
            setIsOverlayVisible(true);
            clearHideTimer();
          }
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') {
            isPointerInsideRef.current = true;
            showOverlay(IDLE_HIDE_MS);
          }
        }}
        onPointerMove={(event) => {
          if (event.pointerType !== 'touch') {
            isPointerInsideRef.current = true;
            showOverlay(IDLE_HIDE_MS);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'touch') {
            isPointerInsideRef.current = false;
            isHoveringControlsRef.current = false;
            hideOverlayRespectingNativeCover();
          }
        }}
        onPointerDown={() => {
          isKeyboardFocusRef.current = false;
        }}
        onClick={handleStageClick}
        className={`w-full select-none touch-manipulation overflow-hidden bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60 ${
          isFallbackFullscreen
            ? 'fixed inset-0 z-50 h-dvh w-screen'
            : isNativeFullscreen
              ? 'relative h-full'
              : 'relative studio-monitor-stage'
        } ${isPlaying && !overlayShown ? 'cursor-none' : 'cursor-pointer'}`}
      >
        {isVertical ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060608]">
            {/* Blurred ambient video backdrop for 9:16 vertical clips */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <ThumbnailImage
                youtubeId={activeClip.youtubeId}
                localThumbnail={activeClip.localThumbnail}
                alt=""
                loading="eager"
                className="h-full w-full scale-110 object-cover opacity-55 blur-2xl brightness-[0.6]"
              />
              {showIframe && (
                <iframe
                  ref={bgIframeRef}
                  key={`${activeClip.id}-preview-v-bg`}
                  src={getYoutubePreviewEmbedUrl(
                    activeClip.youtubeId,
                    activeClip.previewStartSec,
                  )}
                  title=""
                  aria-hidden="true"
                  tabIndex={-1}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  onLoad={handleBgIframeLoad}
                  className={`pointer-events-none absolute left-1/2 top-1/2 aspect-[9/16] w-full -translate-x-1/2 -translate-y-1/2 scale-110 border-0 blur-2xl brightness-[0.65] transition-opacity duration-300 ${
                    isIframeVisible ? 'opacity-80' : 'opacity-0'
                  }`}
                />
              )}
              <div className="absolute inset-0 bg-black/25" />
            </div>

            {/* Crisp 9:16 vertical stage */}
            <div className="relative z-10 aspect-[9/16] h-full overflow-hidden border-x border-white/12 bg-black shadow-2xl">
              <ThumbnailImage
                youtubeId={activeClip.youtubeId}
                localThumbnail={activeClip.localThumbnail}
                alt={activeClip.title}
                loading="eager"
                className="h-full w-full object-cover"
              />
              {showIframe && (
                <iframe
                  ref={iframeRef}
                  key={`${activeClip.id}-preview-v`}
                  src={getYoutubePreviewEmbedUrl(
                    activeClip.youtubeId,
                    activeClip.previewStartSec,
                  )}
                  title={`${activeClip.title} muted preview`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  onLoad={handleIframeLoad}
                  className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-300 ${
                    isIframeVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-black [container-type:size]">
            <div
              className="relative overflow-hidden"
              style={{
                width: 'min(100cqw, calc(100cqh * 16 / 9))',
                height: 'min(100cqh, calc(100cqw * 9 / 16))',
              }}
            >
              <ThumbnailImage
                youtubeId={activeClip.youtubeId}
                localThumbnail={activeClip.localThumbnail}
                alt={activeClip.title}
                loading="eager"
                className="h-full w-full object-cover"
              />
              {showIframe && (
                <iframe
                  ref={iframeRef}
                  key={`${activeClip.id}-preview-h`}
                  src={getYoutubePreviewEmbedUrl(
                    activeClip.youtubeId,
                    activeClip.previewStartSec,
                  )}
                  title={`${activeClip.title} muted preview`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  onLoad={handleIframeLoad}
                  className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-300 ${
                    isIframeVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </div>
          </div>
        )}

        {/* Double-tap / double-click ±5s seek visual feedback */}
        <SeekFeedbackOverlay feedback={seekFeedback} />

        {/* Bottom-right Controls: Standalone Sound Player + Fullscreen (always visible) */}
        <div
          onPointerEnter={(event) => {
            if (event.pointerType !== 'touch') {
              isHoveringControlsRef.current = true;
              clearHideTimer();
            }
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== 'touch') {
              isHoveringControlsRef.current = false;
              if (isPlayingRef.current && !isKeyboardFocusRef.current) {
                scheduleHideOverlay(IDLE_HIDE_MS);
              }
            }
          }}
          className="pointer-events-auto absolute right-3 bottom-3 z-30 flex items-center gap-1.5"
        >
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              exitFullscreen();
              onOpenModal(activeClip);
            }}
            aria-label={`Open ${activeClip.title} with sound`}
            title="단독 플레이어로 보기"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 active:scale-95"
          >
            <SquarePlay className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              handleToggleFullscreen();
              showOverlay(IDLE_HIDE_MS);
            }}
            aria-label={isFullscreen ? '전체화면 종료' : '전체화면'}
            title={isFullscreen ? '전체화면 종료' : '전체화면'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 active:scale-95"
          >
            {isFullscreen ? (
              <Minimize className="h-4 w-4" />
            ) : (
              <Maximize className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Bottom thin clip progress bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-0.5 bg-white/10">
          <div
            className="h-full bg-[#E5484D] transition-[width] duration-75"
            style={{ width: `${clipProgress}%` }}
          />
        </div>
      </div>

      {/* Metadata, SMPTE Timecode & NLE Transport Deck */}
      <div className="studio-monitor-deck flex shrink-0 flex-col gap-2.5 border-t border-white/10 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="min-w-0 space-y-1">
          <div className="studio-monitor-eyebrow flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            <span className="text-zinc-200">{activeClip.role}</span>
            <span>·</span>
            <span>{activeClip.client}</span>
            <span>·</span>
            <span>{activeClip.year}</span>
            <span>·</span>
            <span>RT {activeClip.runtimeLabel}</span>
          </div>
          <h1 className="studio-monitor-title truncate font-display text-base font-semibold tracking-tight text-white sm:text-lg">
            {activeClip.title}
          </h1>
          <p className="studio-monitor-desc line-clamp-1 text-xs text-zinc-400">
            {activeClip.description}
          </p>
        </div>

        {/* SMPTE 24fps Timecode + External NLE Transport Controls (synced with overlay) */}
        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
          <div className="studio-monitor-timecode rounded-md border border-white/10 bg-[#09090B] px-2.5 py-1.5 font-mono text-xs tabular-nums text-zinc-100">
            <span>{formatSMPTE(currentTime)}</span>
            <span className="mx-1.5 text-zinc-600">/</span>
            <span className="text-zinc-500">{formatSMPTE(totalDuration)}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevClip}
              disabled={!canPrevClip}
              aria-label={isPrevRestart ? '처음부터 다시 재생 (J)' : '이전 클립 (J)'}
              title={prevTitle}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/25 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:text-zinc-300"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-pressed={isPlaying}
              aria-label={
                isPlaying ? 'Pause timeline (Space)' : 'Play timeline (Space)'
              }
              title={isPlaying ? 'Pause (Space / K)' : 'Play (Space / K)'}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-zinc-100 text-zinc-950 transition-colors hover:bg-white active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={onNextClip}
              disabled={!canNextClip}
              aria-label="Next clip (L)"
              title="Next clip (L)"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/25 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:text-zinc-300"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
```

---

## `src/components/SeekFeedbackOverlay.tsx`

```tsx
import { FastForward, Rewind } from 'lucide-react';
import type { SeekFeedbackState } from '../hooks/useDoubleTapSeek';

interface SeekFeedbackOverlayProps {
  feedback: SeekFeedbackState | null;
}

export function SeekFeedbackOverlay({ feedback }: SeekFeedbackOverlayProps) {
  if (!feedback) return null;

  const isLeft = feedback.side === 'left';
  const label = `${isLeft ? '-' : '+'}${feedback.totalSec}초`;

  return (
    <div
      key={feedback.key}
      role="status"
      aria-live="polite"
      aria-label={`${isLeft ? '뒤로' : '앞으로'} ${feedback.totalSec}초 이동`}
      className={`pointer-events-none absolute inset-y-0 z-20 flex w-[34%] items-center justify-center bg-white/10 backdrop-blur-[2px] ${
        isLeft ? 'left-0 rounded-r-full' : 'right-0 rounded-l-full'
      }`}
    >
      <div className="flex flex-col items-center gap-1 rounded-full bg-black/55 px-4 py-2.5 text-white shadow-lg backdrop-blur-md">
        {isLeft ? (
          <Rewind className="h-5 w-5 fill-current" aria-hidden="true" />
        ) : (
          <FastForward className="h-5 w-5 fill-current" aria-hidden="true" />
        )}
        <span className="font-mono text-xs font-semibold tabular-nums">
          {label}
        </span>
      </div>
    </div>
  );
}
```

---

## `src/components/SelectedWorksPanel.tsx`

```tsx
import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  ExternalLink,
  Pencil,
  Plus,
  Smartphone,
  Trash2,
  Tv,
} from 'lucide-react';
import { TRACK_MAP } from '../data/portfolio';
import type { PortfolioCategory, TimelineClip } from '../types/portfolio';
import { formatShortTime, getYoutubeWatchUrl } from '../utils/youtube';
import { ThumbnailImage } from './ThumbnailImage';

interface SelectedWorksPanelProps {
  clips: TimelineClip[];
  activeClipId: string | null;
  activeCategory: PortfolioCategory;
  isAdmin: boolean;
  onSelectClip: (clip: TimelineClip) => void;
  onAddProject: () => void;
  onEditProject: (clip: TimelineClip) => void;
  onDeleteProject: (id: string) => void;
}

export function SelectedWorksPanel({
  clips,
  activeClipId,
  activeCategory,
  isAdmin,
  onSelectClip,
  onAddProject,
  onEditProject,
  onDeleteProject,
}: SelectedWorksPanelProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const activeTrack =
    activeCategory === 'all' ? null : TRACK_MAP[activeCategory];

  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = window.setTimeout(() => setConfirmDeleteId(null), 2500);
    return () => window.clearTimeout(timer);
  }, [confirmDeleteId]);

  useEffect(() => {
    if (!isAdmin) setConfirmDeleteId(null);
  }, [isAdmin]);
  return (
    <aside
      aria-label="Selected Works"
      className="studio-bin overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-200">
            SELECTED WORKS
          </span>
          <span className="shrink-0 rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-400">
            {clips.length}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`max-w-[140px] truncate rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
              activeTrack
                ? 'border-white/20 bg-white/10 text-zinc-100'
                : 'border-white/10 bg-white/[0.04] text-zinc-400'
            }`}
            title={
              activeTrack
                ? `${activeTrack.code} · ${activeTrack.label}`
                : 'All Tracks'
            }
          >
            {activeTrack ? `${activeTrack.code} · ${activeTrack.label}` : 'ALL'}
          </span>

          {isAdmin && (
            <button
              type="button"
              onClick={onAddProject}
              className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          )}
        </div>
      </div>

      <LayoutGroup>
        <div className="studio-bin-list studio-scroll">
          <div className="relative overflow-hidden divide-y divide-white/6">
            <AnimatePresence mode="popLayout" initial={false}>
              {clips.map((clip, index) => {
                const isActive = clip.id === activeClipId;
                return (
                  <motion.div
                    key={clip.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className={`group relative flex items-center gap-2 px-3.5 py-2.5 transition-colors sm:px-4 ${
                      isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    {/* Active left accent bar */}
                    {isActive && (
                      <motion.span
                        layoutId="active-bin-bar"
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-y-0 left-0 w-0.5 bg-[#E5484D]"
                      />
                    )}

                    {/* Primary selectable clip button (no nested interactive controls) */}
                    <button
                      type="button"
                      onClick={() => onSelectClip(clip)}
                      aria-current={isActive ? 'true' : undefined}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      {/* Compact Thumbnail */}
                      <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md border border-white/10 bg-zinc-900">
                        <ThumbnailImage
                          youtubeId={clip.youtubeId}
                          localThumbnail={clip.localThumbnail}
                          alt=""
                        />
                        <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.2 font-mono text-[8px] tabular-nums text-zinc-200">
                          {clip.runtimeLabel}
                        </span>
                      </div>

                      {/* Metadata */}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
                          <span className="text-zinc-400">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{clip.trackCode}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5">
                            {clip.aspect === '9:16' ? (
                              <Smartphone className="h-2.5 w-2.5" aria-hidden="true" />
                            ) : (
                              <Tv className="h-2.5 w-2.5" aria-hidden="true" />
                            )}
                            {clip.aspect}
                          </span>
                          <span className="ml-auto tabular-nums text-zinc-600">
                            {formatShortTime(clip.startSec)}
                          </span>
                        </div>

                        <h2
                          className={`truncate font-display text-xs font-semibold sm:text-sm ${
                            isActive
                              ? 'text-white'
                              : 'text-zinc-200 group-hover:text-white'
                          }`}
                        >
                          {clip.title}
                        </h2>

                        <p className="truncate text-[11px] text-zinc-400">
                          {clip.role} · {clip.year}
                        </p>
                      </div>
                    </button>

                  {/* Action Buttons */}
                  <div className="flex shrink-0 items-center gap-1">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onEditProject(clip);
                          }}
                          aria-label={`Edit ${clip.title}`}
                          title="Edit"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            if (confirmDeleteId === clip.id) {
                              setConfirmDeleteId(null);
                              onDeleteProject(clip.id);
                            } else {
                              setConfirmDeleteId(clip.id);
                            }
                          }}
                          aria-label={
                            confirmDeleteId === clip.id
                              ? `Confirm delete ${clip.title}`
                              : `Delete ${clip.title}`
                          }
                          title={
                            confirmDeleteId === clip.id
                              ? 'Click again to delete'
                              : 'Delete'
                          }
                          className={`flex h-7 items-center justify-center rounded-md border transition-colors ${
                            confirmDeleteId === clip.id
                              ? 'border-[#E5484D] bg-[#E5484D] px-1.5 font-mono text-[10px] font-semibold text-white'
                              : 'w-7 border-white/10 bg-[#18181B] text-zinc-400 hover:border-[#E5484D]/60 hover:text-[#E5484D]'
                          }`}
                        >
                          {confirmDeleteId === clip.id ? (
                            'Del?'
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                        </button>
                      </>
                    )}

                    <a
                      href={
                        clip.moreUrl ||
                        getYoutubeWatchUrl(clip.youtubeId, clip.aspect)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      aria-label={
                        clip.moreUrl
                          ? (clip.moreLabel ?? '외부 링크 열기')
                          : `${clip.title} YouTube에서 보기`
                      }
                      title={
                        clip.moreUrl
                          ? (clip.moreLabel ?? '더보기')
                          : 'YouTube에서 보기'
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {clips.length === 0 && (
            <div className="px-4 py-10 text-center font-mono text-xs text-zinc-500">
              No projects in this track.
            </div>
          )}
          </div>
        </div>
      </LayoutGroup>
    </aside>
  );
}
```

---

## `src/components/ThumbnailImage.tsx`

```tsx
import { useEffect, useMemo, useState } from 'react';
import { Film } from 'lucide-react';
import { getThumbnailCandidates } from '../utils/youtube';

interface ThumbnailImageProps {
  youtubeId: string;
  localThumbnail?: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function ThumbnailImage({
  youtubeId,
  localThumbnail,
  alt,
  className = 'h-full w-full object-cover',
  loading = 'lazy',
}: ThumbnailImageProps) {
  const candidates = useMemo(
    () => getThumbnailCandidates(youtubeId, localThumbnail),
    [youtubeId, localThumbnail],
  );
  const [index, setIndex] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setIndex(0);
    setExhausted(false);
  }, [youtubeId, localThumbnail]);

  const src = candidates[index];

  if (!src || exhausted) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-zinc-900 text-zinc-600">
        <Film className="h-4 w-4" />
        <span className="font-mono text-[9px] uppercase tracking-widest">
          No Preview
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (index < candidates.length - 1) {
          setIndex((prev) => prev + 1);
        } else {
          setExhausted(true);
        }
      }}
      className={className}
    />
  );
}
```

---

## `src/components/Timeline.tsx`

```tsx
import { useCallback, useEffect, useRef, useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { TRACKS } from '../data/portfolio';
import type { PortfolioCategory, TimelineClip } from '../types/portfolio';
import { formatShortTime } from '../utils/youtube';
import { ThumbnailImage } from './ThumbnailImage';

interface TimelineProps {
  clips: TimelineClip[];
  totalDuration: number;
  currentTime: number;
  activeClipId: string | null;
  activeCategory: PortfolioCategory;
  onSelectCategory: (category: PortfolioCategory) => void;
  onActivateClip: (clip: TimelineClip, timeSec?: number) => void;
  onSeek: (timeSec: number) => void;
  onOpenModal: (clip: TimelineClip) => void;
}

interface HoverState {
  timeSec: number;
  percent: number;
  clip: TimelineClip | null;
  isDisabledClip: boolean;
  clientX: number;
  clientY: number;
}

export function Timeline({
  clips,
  totalDuration,
  currentTime,
  activeClipId,
  activeCategory,
  onSelectCategory,
  onActivateClip,
  onSeek,
  onOpenModal,
}: TimelineProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lanesRef = useRef<HTMLDivElement | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubPointerType, setScrubPointerType] = useState<string>('mouse');
  const [hoverState, setHoverState] = useState<HoverState | null>(null);
  const [hoveredDisabledClip, setHoveredDisabledClip] =
    useState<TimelineClip | null>(null);

  const enabledClips =
    activeCategory === 'all'
      ? clips
      : clips.filter((c) => c.category === activeCategory);

  // Wider timeline scale so short-form clips remain clearly visible while long clips are capped
  const pxPerSec =
    totalDuration > 300
      ? 6.5
      : totalDuration > 120
        ? 8.5
        : totalDuration > 45
          ? 12
          : 20;
  const minTimelineWidthPx = Math.max(0, Math.round(totalDuration * pxPerSec));

  // Manual jump to the currently playing playhead position
  const handleScrollToPlayhead = useCallback(() => {
    const scroller = scrollContainerRef.current;
    const canvas = lanesRef.current;
    if (!scroller || !canvas || totalDuration <= 0) return;

    const canvasWidth = canvas.offsetWidth;
    if (canvasWidth <= scroller.clientWidth + 1) return;

    const playheadX =
      Math.min(1, Math.max(0, currentTime / totalDuration)) * canvasWidth;
    const maxScrollLeft = Math.max(0, canvasWidth - scroller.clientWidth);
    const targetLeft = Math.min(
      maxScrollLeft,
      Math.max(0, playheadX - scroller.clientWidth / 2),
    );
    scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [currentTime, totalDuration]);

  const getTimeFromClientX = useCallback(
    (clientX: number): { timeSec: number; percent: number } => {
      const el = lanesRef.current;
      if (!el) return { timeSec: 0, percent: 0 };
      const rect = el.getBoundingClientRect();
      const ratio = Math.min(
        1,
        Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)),
      );
      return {
        timeSec: ratio * totalDuration,
        percent: ratio * 100,
      };
    },
    [totalDuration],
  );

  const getClipAtTime = useCallback(
    (timeSec: number): TimelineClip | null => {
      if (enabledClips.length === 0) return null;
      return (
        enabledClips.find((c) => timeSec >= c.startSec && timeSec < c.endSec) ??
        null
      );
    },
    [enabledClips],
  );

  // Drag scrubbing on the timeline ruler/tracks (supports touch & pointercancel)
  useEffect(() => {
    if (!isScrubbing) return;

    const handleMove = (event: PointerEvent) => {
      const { timeSec, percent } = getTimeFromClientX(event.clientX);
      onSeek(timeSec);
      const clip = getClipAtTime(timeSec);
      setHoverState({
        timeSec,
        percent,
        clip,
        isDisabledClip: false,
        clientX: event.clientX,
        clientY: event.clientY,
      });
    };

    const handleEnd = () => {
      setIsScrubbing(false);
      if (scrubPointerType === 'touch') {
        setHoverState(null);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [isScrubbing, scrubPointerType, getTimeFromClientX, getClipAtTime, onSeek]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const { timeSec, percent } = getTimeFromClientX(event.clientX);
    onSeek(timeSec);
    setScrubPointerType(event.pointerType);
    setIsScrubbing(true);
    if (event.pointerType === 'touch') {
      const clip = getClipAtTime(timeSec);
      setHoverState({
        timeSec,
        percent,
        clip,
        isDisabledClip: false,
        clientX: event.clientX,
        clientY: event.clientY,
      });
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const { timeSec, percent } = getTimeFromClientX(event.clientX);
    const enabledClip = getClipAtTime(timeSec);
    const previewClip = hoveredDisabledClip ?? enabledClip;
    setHoverState({
      timeSec,
      percent,
      clip: previewClip,
      isDisabledClip: Boolean(hoveredDisabledClip),
      clientX: event.clientX,
      clientY: event.clientY,
    });
  };

  const handlePointerLeave = () => {
    setHoveredDisabledClip(null);
    if (!isScrubbing) {
      setHoverState(null);
    }
  };

  const playheadPercent = Math.min(
    100,
    Math.max(0, (currentTime / Math.max(0.001, totalDuration)) * 100),
  );

  // Ruler ticks at clean fixed intervals matched to the wider timeline scale
  const tickIntervalSec =
    totalDuration <= 90 ? 15 : 30;
  const ticks: Array<{ sec: number; percent: number }> = [];
  for (let sec = 0; sec <= totalDuration; sec += tickIntervalSec) {
    ticks.push({
      sec,
      percent: (sec / Math.max(0.001, totalDuration)) * 100,
    });
  }
  const lastTick = ticks[ticks.length - 1];
  if (!lastTick || totalDuration - lastTick.sec >= tickIntervalSec * 0.4) {
    ticks.push({ sec: totalDuration, percent: 100 });
  }

  // Compute viewport-clamped popover coordinates when hovering a clip
  const renderPopover = () => {
    if (!hoverState?.clip || isScrubbing) return null;
    const clip = hoverState.clip;
    const isVertical = clip.aspect === '9:16';
    const cardWidth = isVertical ? 128 : 220;
    const cardHeight = isVertical ? 268 : 182;
    const margin = 14;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const left = Math.min(
      Math.max(margin, hoverState.clientX - cardWidth / 2),
      vw - cardWidth - margin,
    );
    const preferTop = hoverState.clientY - cardHeight - 18;
    const top = preferTop > 12 ? preferTop : hoverState.clientY + 18;

    return (
      <div
        className="pointer-events-none fixed z-50 overflow-hidden rounded-lg border border-white/20 bg-[#111113]/95 shadow-2xl backdrop-blur-md"
        style={{
          left: `${left}px`,
          top: `${top}px`,
          width: `${cardWidth}px`,
        }}
      >
        <div
          className={`relative w-full overflow-hidden bg-black ${
            isVertical ? 'aspect-[9/16]' : 'aspect-video'
          }`}
        >
          <ThumbnailImage
            youtubeId={clip.youtubeId}
            localThumbnail={clip.localThumbnail}
            alt={clip.title}
            loading="eager"
          />
          <span className="absolute left-1.5 top-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9px] font-medium text-zinc-200">
            {clip.trackCode} · {clip.aspect}
          </span>
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-zinc-200">
            {formatShortTime(hoverState.timeSec)}
          </span>
        </div>
        <div className="space-y-0.5 px-2.5 py-2">
          <div className="flex items-center justify-between gap-1.5">
            <p className="truncate font-display text-xs font-semibold text-white">
              {clip.title}
            </p>
            {hoverState.isDisabledClip && (
              <span className="shrink-0 rounded bg-[#E5484D]/20 px-1 py-0.5 font-mono text-[8px] font-semibold uppercase text-[#E5484D]">
                Switch
              </span>
            )}
          </div>
          <p className="truncate font-mono text-[10px] text-zinc-400">
            {hoverState.isDisabledClip
              ? `Click to solo ${clip.trackCode} · ${clip.trackLabel}`
              : clip.role}
          </p>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="Multi-track NLE Timeline"
      className="shrink-0 select-none overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
    >
      {/* Timeline Header Bar */}
      <div className="studio-timeline-header flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-300">
            SEQUENCE TIMELINE
          </span>
          {isScrubbing && scrubPointerType === 'touch' && hoverState ? (
            <span className="truncate rounded bg-[#E5484D]/20 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-100">
              {formatShortTime(hoverState.timeSec)}
              {hoverState.clip ? ` · ${hoverState.clip.title}` : ''}
            </span>
          ) : (
            <>
              <span className="studio-timeline-hint hidden font-mono text-[10px] text-zinc-500 sm:inline">
                Click to jump · Double-click clip for sound
              </span>
              <span className="studio-timeline-hint truncate font-mono text-[10px] text-zinc-500 sm:hidden">
                Drag to scrub
              </span>
            </>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleScrollToPlayhead}
            aria-label="플레이 중인 위치로 스크롤"
            title="플레이 중인 위치로 스크롤"
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#18181B] px-2 py-0.5 font-mono text-[10px] text-zinc-300 transition-colors hover:border-white/25 hover:text-white active:scale-95"
          >
            <LocateFixed className="h-3 w-3 text-[#E5484D]" />
            <span>현재 위치</span>
          </button>
          <span className="font-mono text-[10px] tabular-nums text-zinc-500">
            24 FPS · {enabledClips.length}
            {activeCategory !== 'all' ? `/${clips.length}` : ''} CLIPS
          </span>
        </div>
      </div>

      {/* Main Grid: Left Track Labels + Right Interactive Lanes */}
      <div className="studio-timeline-grid grid grid-cols-[84px_minmax(0,1fr)] sm:grid-cols-[128px_minmax(0,1fr)]">
        {/* Left Track Header Column — synced with Header category filter */}
        <div className="border-r border-white/10 bg-[#0D0D10]">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            title="Show all tracks"
            className={`studio-timeline-ruler-btn flex h-7 w-full items-center justify-between border-b border-white/10 px-2.5 text-left font-mono text-[10px] uppercase tracking-wider transition-colors sm:px-3 ${
              activeCategory === 'all'
                ? 'text-zinc-300'
                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className="studio-timeline-tracks-text">TRACKS</span>
            {activeCategory !== 'all' && (
              <span className="rounded bg-white/10 px-1 py-0.5 text-[8px] text-zinc-200">
                ALL
              </span>
            )}
          </button>
          {TRACKS.map((track) => {
            const isSelectedTrack = activeCategory === track.id;
            const isTrackDisabled =
              activeCategory !== 'all' && activeCategory !== track.id;
            const isPlayingTrack = enabledClips.some(
              (c) => c.id === activeClipId && c.category === track.id,
            );

            return (
              <button
                key={track.id}
                type="button"
                onClick={() =>
                  onSelectCategory(isSelectedTrack ? 'all' : track.id)
                }
                aria-pressed={isSelectedTrack}
                title={
                  isSelectedTrack
                    ? `Click again to return to All (${track.label})`
                    : `Activate ${track.label} track`
                }
                className={`studio-timeline-track-btn relative flex h-[var(--studio-track-h)] w-full items-center gap-2 border-b border-white/6 px-2.5 text-left transition-all last:border-b-0 sm:px-3 ${
                  isSelectedTrack
                    ? 'bg-white/[0.08] text-white'
                    : isTrackDisabled
                      ? 'opacity-35 hover:bg-white/[0.03] hover:opacity-75'
                      : 'hover:bg-white/[0.04]'
                }`}
              >
                {(isSelectedTrack || isPlayingTrack) && (
                  <span
                    className={`absolute inset-y-0 left-0 w-0.5 ${
                      isSelectedTrack ? 'bg-[#E5484D]' : 'bg-white/30'
                    }`}
                  />
                )}
                <span
                  className={`studio-timeline-track-code rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                    isSelectedTrack
                      ? 'border-[#E5484D] bg-[#E5484D] text-white'
                      : isPlayingTrack
                        ? 'border-white/25 bg-zinc-800 text-white'
                        : 'border-white/10 bg-zinc-900 text-zinc-300'
                  }`}
                >
                  {track.code}
                </span>
                <span
                  className={`studio-timeline-track-label truncate text-[11px] font-medium transition-colors ${
                    isSelectedTrack || isPlayingTrack
                      ? 'text-zinc-100'
                      : 'text-zinc-400'
                  }`}
                >
                  {track.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Interactive Timeline Lanes (Horizontally Scrollable Ruler + Tracks + Playhead + Skimmer) */}
        <div
          ref={scrollContainerRef}
          className="studio-scroll overflow-x-auto overflow-y-hidden bg-[#0A0A0D]"
        >
          <div
            ref={lanesRef}
            role="slider"
            tabIndex={0}
            aria-label="타임라인 재생 위치"
            aria-valuemin={0}
            aria-valuemax={Math.floor(totalDuration)}
            aria-valuenow={Math.floor(currentTime)}
            aria-valuetext={`${formatShortTime(currentTime)} / ${formatShortTime(totalDuration)}`}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 15 : 5;
              if (event.key === 'ArrowLeft') {
                event.preventDefault();
                onSeek(Math.max(0, currentTime - step));
              } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                onSeek(Math.min(totalDuration, currentTime + step));
              } else if (event.key === 'Home') {
                event.preventDefault();
                onSeek(0);
              } else if (event.key === 'End') {
                event.preventDefault();
                onSeek(Math.max(0, totalDuration - 0.1));
              }
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
              width: minTimelineWidthPx > 0 ? `${minTimelineWidthPx}px` : '100%',
              minWidth: '100%',
            }}
            className="relative cursor-pointer touch-pan-x overflow-hidden bg-[#0A0A0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
          >
          {/* Timecode Ruler */}
          <div className="studio-timeline-ruler relative h-7 border-b border-white/10 bg-[#0E0E11]">
            {ticks.map((tick, idx) => (
              <div
                key={idx}
                className="pointer-events-none absolute top-0 flex h-full flex-col justify-end"
                style={{
                  left: `${tick.percent}%`,
                  transform:
                    idx === ticks.length - 1
                      ? 'translateX(-100%)'
                      : idx === 0
                        ? 'none'
                        : 'translateX(-50%)',
                }}
              >
                <span className="px-1 font-mono text-[9px] tabular-nums text-zinc-500">
                  {formatShortTime(tick.sec)}
                </span>
                <span className="mx-auto h-1.5 w-px bg-white/15" />
              </div>
            ))}
          </div>

          {/* Track Lanes */}
          <div className="relative">
            {/* Subtle vertical grid guides */}
            <div className="pointer-events-none absolute inset-0">
              {ticks.slice(1, -1).map((tick, idx) => (
                <span
                  key={idx}
                  className="absolute inset-y-0 w-px bg-white/[0.04]"
                  style={{ left: `${tick.percent}%` }}
                />
              ))}
            </div>

            {TRACKS.map((track) => {
              const trackClips = clips.filter((c) => c.category === track.id);
              const isTrackDisabled =
                activeCategory !== 'all' && activeCategory !== track.id;

              return (
                <div
                  key={track.id}
                  className={`relative h-[var(--studio-track-h)] border-b border-white/6 transition-opacity last:border-b-0 ${
                    isTrackDisabled ? 'bg-[#070709]/80' : ''
                  }`}
                >
                  {trackClips.map((clip) => {
                    const leftPct = (clip.startSec / totalDuration) * 100;
                    const widthPct =
                      ((clip.endSec - clip.startSec) / totalDuration) * 100;
                    const isActive = !isTrackDisabled && clip.id === activeClipId;
                    const localProgress = isActive
                      ? Math.min(
                          100,
                          Math.max(
                            0,
                            ((currentTime - clip.startSec) /
                              Math.max(0.001, clip.endSec - clip.startSec)) *
                              100,
                          ),
                        )
                      : 0;

                    return (
                      <div
                        key={clip.id}
                        onPointerEnter={(event) => {
                          if (event.pointerType === 'touch') return;
                          if (isTrackDisabled) {
                            setHoveredDisabledClip(clip);
                          }
                        }}
                        onPointerLeave={() => {
                          if (isTrackDisabled) {
                            setHoveredDisabledClip((prev) =>
                              prev?.id === clip.id ? null : prev,
                            );
                          }
                        }}
                        onPointerDown={(event) => {
                          if (!isTrackDisabled) return;
                          if (event.pointerType === 'mouse' && event.button !== 0) {
                            return;
                          }
                          event.stopPropagation();
                          const { timeSec } = getTimeFromClientX(event.clientX);
                          setHoveredDisabledClip(null);
                          onActivateClip(clip, timeSec);
                        }}
                        onDoubleClick={(event) => {
                          event.stopPropagation();
                          if (isTrackDisabled) {
                            onActivateClip(clip);
                          }
                          onOpenModal(clip);
                        }}
                        title={
                          isTrackDisabled
                            ? `Switch to ${clip.trackCode} ${clip.trackLabel} and play "${clip.title}"`
                            : clip.title
                        }
                        className={`studio-timeline-clip group/clip absolute bottom-1.5 top-1.5 overflow-hidden rounded-md border transition-all ${
                          isTrackDisabled
                            ? 'cursor-pointer border-white/8 bg-[#101013] opacity-25 grayscale hover:border-white/30 hover:opacity-65 hover:grayscale-0'
                            : isActive
                              ? 'border-white/40 bg-[#1F1F24]'
                              : 'border-white/12 bg-[#16161A] hover:border-white/25 hover:bg-[#1C1C21]'
                        }`}
                        style={{
                          left: `calc(${leftPct}% + 1px)`,
                          width: `max(4px, calc(${widthPct}% - 2px))`,
                        }}
                      >
                        {/* Inline clip thumbnail backdrop visible directly on the timeline */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                          <ThumbnailImage
                            youtubeId={clip.youtubeId}
                            localThumbnail={clip.localThumbnail}
                            alt=""
                            className={`h-full w-full object-cover transition-opacity duration-200 ${
                              isActive
                                ? 'opacity-50'
                                : 'opacity-30 group-hover/clip:opacity-45'
                            }`}
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0E]/85 via-[#0B0B0E]/55 to-[#0B0B0E]/80" />
                        </div>

                        {/* Active clip left accent bar */}
                        {isActive && (
                          <span className="pointer-events-none absolute inset-y-0 left-0 z-20 w-0.5 bg-[#E5484D]" />
                        )}

                        {/* Subtle played-portion fill */}
                        {isActive && (
                          <span
                            className="pointer-events-none absolute inset-y-0 left-0 z-10 bg-[#E5484D]/18"
                            style={{ width: `${localProgress}%` }}
                          />
                        )}

                        <div className="studio-timeline-clip-inner relative z-10 flex h-full items-center gap-1.5 pr-1.5">
                          {/* Crisp leading thumbnail frame inside the timeline clip */}
                          <div className="studio-timeline-clip-thumb relative h-full w-10 shrink-0 overflow-hidden border-r border-white/15 bg-black sm:w-12">
                            <ThumbnailImage
                              youtubeId={clip.youtubeId}
                              localThumbnail={clip.localThumbnail}
                              alt={clip.title}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <span
                            className={`studio-timeline-clip-title min-w-0 flex-1 truncate text-[11px] font-medium drop-shadow-sm ${
                              isActive
                                ? 'text-white'
                                : 'text-zinc-200 group-hover/clip:text-white'
                            }`}
                          >
                            {clip.title}
                          </span>
                          <span className="studio-timeline-clip-aspect hidden shrink-0 rounded bg-black/55 px-1 py-0.5 font-mono text-[9px] text-zinc-300 sm:inline">
                            {clip.aspect}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Independent Hover Skimmer Bar (does NOT pause playback) */}
          {hoverState && (
            <div
              className="pointer-events-none absolute inset-y-0 z-20"
              style={{ left: `${hoverState.percent}%` }}
            >
              <div className="absolute inset-y-0 -translate-x-1/2 border-l border-white/45" />
              <div className="absolute top-0.5 -translate-x-1/2 rounded bg-zinc-100/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold tabular-nums text-zinc-950 shadow">
                {formatShortTime(hoverState.timeSec)}
              </div>
            </div>
          )}

          {/* Active Auto-Playing Playhead (#E5484D) */}
          <div
            className="pointer-events-none absolute inset-y-0 z-30"
            style={{ left: `${playheadPercent}%` }}
          >
            {/* Playhead cap */}
            <div className="absolute top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-b-sm bg-[#E5484D] shadow" />
            {/* Playhead vertical line */}
            <div className="absolute inset-y-0 w-[1.5px] -translate-x-1/2 bg-[#E5484D]" />
          </div>
          </div>
        </div>
      </div>

      {/* Cursor-following Thumbnail Popover */}
      {renderPopover()}
    </section>
  );
}
```

---

## `src/components/VideoModal.tsx`

```tsx
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ExternalLink,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useDoubleTapSeek } from '../hooks/useDoubleTapSeek';
import { useFullscreen } from '../hooks/useFullscreen';
import { useIsPortrait } from '../hooks/useIsPortrait';
import type { TimelineClip } from '../types/portfolio';
import {
  disableYoutubeCaptions,
  formatShortTime,
  getYoutubeModalEmbedUrl,
  getYoutubePreviewEmbedUrl,
  getYoutubeWatchUrl,
  initYoutubePlayerBridge,
  isYoutubeOrigin,
  parseYoutubeMessage,
  sendYoutubeCommand,
} from '../utils/youtube';
import { SeekFeedbackOverlay } from './SeekFeedbackOverlay';
import { ThumbnailImage } from './ThumbnailImage';

interface VideoModalProps {
  clip: TimelineClip | null;
  canGoPrevClip: boolean;
  canNextClip: boolean;
  onPrevClip: () => void;
  onNextClip: () => void;
  onClose: () => void;
}

const COMMAND_SYNC_GUARD_MS = 350;
const BRIDGE_HANDSHAKE_INTERVAL_MS = 250;
const BRIDGE_HANDSHAKE_MAX_ATTEMPTS = 20;
const IDLE_HIDE_MS = 2500;
const IFRAME_REVEAL_DELAY_MS = 650;
const RESUME_COVER_HOLD_MS = 1200;
const RESTART_THRESHOLD_SEC = 3;

export function VideoModal({
  clip,
  canGoPrevClip,
  canNextClip,
  onPrevClip,
  onNextClip,
  onClose,
}: VideoModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const playerStageRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const bgIframeRef = useRef<HTMLIFrameElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lastCommandAtRef = useRef(0);
  const lastInfoTimeAtRef = useRef(0);
  const bridgeConnectedRef = useRef(false);
  const handshakeTimerRef = useRef<number | null>(null);

  const hideOverlayTimerRef = useRef<number | null>(null);
  const iframeRevealTimerRef = useRef<number | null>(null);
  const nativeCoverUntilRef = useRef(0);
  const lastYoutubeStateRef = useRef<number | null>(null);
  const awaitingPlayConfirmRef = useRef(false);
  const hasStartedRef = useRef(false);
  const isHoveringControlsRef = useRef(false);
  const isKeyboardFocusRef = useRef(false);
  const isPointerInsideRef = useRef(false);
  const lastPointerTypeRef = useRef<string>('mouse');

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);
  const [isIframeVisible, setIsIframeVisible] = useState(false);

  const isPortrait = useIsPortrait();
  const {
    isFullscreen,
    isFallbackFullscreen,
    toggleFullscreen: handleToggleFullscreen,
    setIsFallbackFullscreen,
  } = useFullscreen(playerStageRef, { handleEscape: false });

  useDialogFocus(Boolean(clip), dialogRef);

  const isPlayingRef = useRef(isPlaying);
  const isScrubbingRef = useRef(isScrubbing);
  const durationRef = useRef(duration);
  const currentTimeRef = useRef(currentTime);

  isPlayingRef.current = isPlaying;
  isScrubbingRef.current = isScrubbing;
  durationRef.current = duration;
  currentTimeRef.current = currentTime;

  const isYoutubeHoldingNativeUi = useCallback(() => {
    if (!isPlayingRef.current) return true;
    if (awaitingPlayConfirmRef.current) return true;
    if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) return true;
    return false;
  }, []);

  const stopHandshake = useCallback(() => {
    if (handshakeTimerRef.current !== null) {
      window.clearInterval(handshakeTimerRef.current);
      handshakeTimerRef.current = null;
    }
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideOverlayTimerRef.current !== null) {
      window.clearTimeout(hideOverlayTimerRef.current);
      hideOverlayTimerRef.current = null;
    }
  }, []);

  const clearIframeRevealTimer = useCallback(() => {
    if (iframeRevealTimerRef.current !== null) {
      window.clearTimeout(iframeRevealTimerRef.current);
      iframeRevealTimerRef.current = null;
    }
  }, []);

  const getRemainingNativeCoverMs = useCallback(() => {
    return Math.max(0, nativeCoverUntilRef.current - performance.now());
  }, []);

  const extendNativeCover = useCallback((holdMs = RESUME_COVER_HOLD_MS) => {
    const target = performance.now() + holdMs;
    if (target > nativeCoverUntilRef.current) {
      nativeCoverUntilRef.current = target;
    }
  }, []);

  const scheduleHideOverlay = useCallback(
    (delayMs = IDLE_HIDE_MS) => {
      clearHideTimer();
      const effectiveDelay = Math.max(delayMs, getRemainingNativeCoverMs());
      hideOverlayTimerRef.current = window.setTimeout(() => {
        if (
          isPlayingRef.current &&
          !isScrubbingRef.current &&
          !isHoveringControlsRef.current &&
          !isKeyboardFocusRef.current
        ) {
          if (isYoutubeHoldingNativeUi()) {
            scheduleHideOverlay(Math.max(500, getRemainingNativeCoverMs()));
            return;
          }
          const remaining = getRemainingNativeCoverMs();
          if (remaining > 0) {
            scheduleHideOverlay(remaining);
            return;
          }
          setIsOverlayVisible(false);
        }
      }, effectiveDelay);
    },
    [clearHideTimer, getRemainingNativeCoverMs, isYoutubeHoldingNativeUi],
  );

  const hideOverlayRespectingNativeCover = useCallback(() => {
    if (
      !isPlayingRef.current ||
      isScrubbingRef.current ||
      isHoveringControlsRef.current ||
      isKeyboardFocusRef.current
    ) {
      return;
    }
    if (isYoutubeHoldingNativeUi()) {
      scheduleHideOverlay(Math.max(500, getRemainingNativeCoverMs()));
      return;
    }
    const remaining = getRemainingNativeCoverMs();
    if (remaining > 0) {
      scheduleHideOverlay(remaining);
      return;
    }
    clearHideTimer();
    setIsOverlayVisible(false);
  }, [
    clearHideTimer,
    getRemainingNativeCoverMs,
    isYoutubeHoldingNativeUi,
    scheduleHideOverlay,
  ]);

  const showOverlay = useCallback(
    (delayMs = IDLE_HIDE_MS) => {
      setIsOverlayVisible(true);
      if (
        !isPlayingRef.current ||
        isScrubbingRef.current ||
        isHoveringControlsRef.current ||
        isKeyboardFocusRef.current
      ) {
        clearHideTimer();
        return;
      }
      scheduleHideOverlay(delayMs);
    },
    [clearHideTimer, scheduleHideOverlay],
  );

  const seekByDoubleTap = useCallback((deltaSec: number) => {
    const dur = durationRef.current;
    const clamped =
      dur > 0
        ? Math.min(Math.max(0, currentTimeRef.current + deltaSec), dur)
        : Math.max(0, currentTimeRef.current + deltaSec);
    currentTimeRef.current = clamped;
    setCurrentTime(clamped);
    lastInfoTimeAtRef.current = performance.now();
    sendYoutubeCommand(iframeRef.current, 'seekTo', [clamped, true]);
    sendYoutubeCommand(bgIframeRef.current, 'seekTo', [clamped, true]);
  }, []);

  const handleTogglePlay = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    lastCommandAtRef.current = performance.now();
    // If browser blocked initial unmuted autoplay, clicking Play/Pause retries playback under user gesture
    if (
      isPlayingRef.current &&
      !hasStartedRef.current &&
      lastYoutubeStateRef.current !== 1
    ) {
      awaitingPlayConfirmRef.current = true;
      extendNativeCover(RESUME_COVER_HOLD_MS);
      sendYoutubeCommand(iframe, 'playVideo');
      sendYoutubeCommand(bgIframeRef.current, 'playVideo');
      showOverlay(RESUME_COVER_HOLD_MS);
      return;
    }
    if (isPlayingRef.current) {
      awaitingPlayConfirmRef.current = false;
      clearIframeRevealTimer();
      isPlayingRef.current = false;
      setIsPlaying(false);
      sendYoutubeCommand(iframe, 'pauseVideo');
      sendYoutubeCommand(bgIframeRef.current, 'pauseVideo');
      clearHideTimer();
      setIsOverlayVisible(true);
      return;
    }

    const dur = durationRef.current;
    if (dur > 0 && currentTimeRef.current >= dur - 0.35) {
      setCurrentTime(0);
      sendYoutubeCommand(iframe, 'seekTo', [0, true]);
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [0, true]);
    }
    if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) {
      awaitingPlayConfirmRef.current = true;
    }
    extendNativeCover(RESUME_COVER_HOLD_MS);
    isPlayingRef.current = true;
    setIsPlaying(true);
    sendYoutubeCommand(iframe, 'playVideo');
    sendYoutubeCommand(bgIframeRef.current, 'playVideo');
    showOverlay(RESUME_COVER_HOLD_MS);
  }, [clearHideTimer, clearIframeRevealTimer, extendNativeCover, showOverlay]);

  const handleStageSingleTap = useCallback(() => {
    if (lastPointerTypeRef.current === 'touch') {
      if (!isPlayingRef.current) {
        handleTogglePlay();
        return;
      }
      if (!isOverlayVisible) {
        showOverlay(IDLE_HIDE_MS);
      } else {
        hideOverlayRespectingNativeCover();
      }
      return;
    }
    handleTogglePlay();
  }, [
    handleTogglePlay,
    hideOverlayRespectingNativeCover,
    isOverlayVisible,
    showOverlay,
  ]);

  const {
    seekFeedback,
    handleStageClick,
    reset: resetDoubleTap,
  } = useDoubleTapSeek({
    onSeek: seekByDoubleTap,
    onSingleTap: handleStageSingleTap,
  });

  // Reset playback state when switching clips or opening modal
  useEffect(() => {
    if (!clip) return;
    setIsPlaying(true);
    setIsMuted(false);
    setCurrentTime(0);
    setDuration(0);
    setIsScrubbing(false);
    setScrubTime(null);
    clearIframeRevealTimer();
    resetDoubleTap();
    setIsFallbackFullscreen(false);
    setIsIframeVisible(false);
    hasStartedRef.current = false;
    lastYoutubeStateRef.current = null;
    awaitingPlayConfirmRef.current = false;
    lastInfoTimeAtRef.current = 0;
    bridgeConnectedRef.current = false;
    isHoveringControlsRef.current = false;
    isKeyboardFocusRef.current = false;
    nativeCoverUntilRef.current = 0;
    clearHideTimer();
    setIsOverlayVisible(false);
    stopHandshake();
    return () => {
      clearIframeRevealTimer();
      resetDoubleTap();
      clearHideTimer();
      stopHandshake();
    };
  }, [
    clip?.id,
    clip,
    stopHandshake,
    clearHideTimer,
    clearIframeRevealTimer,
    resetDoubleTap,
    setIsFallbackFullscreen,
  ]);

  // Persist overlay when paused or scrubbing; auto-hide after idle when playing
  useEffect(() => {
    if (!isPlaying || isScrubbing) {
      clearHideTimer();
      setIsOverlayVisible(true);
    } else if (
      isOverlayVisible &&
      !isHoveringControlsRef.current &&
      !isKeyboardFocusRef.current
    ) {
      scheduleHideOverlay(IDLE_HIDE_MS);
    }
  }, [
    isPlaying,
    isScrubbing,
    isOverlayVisible,
    clearHideTimer,
    scheduleHideOverlay,
  ]);

  const handleBgIframeLoad = useCallback(() => {
    const bgIframe = bgIframeRef.current;
    if (!bgIframe) return;
    if (!isPlayingRef.current) {
      sendYoutubeCommand(bgIframe, 'pauseVideo');
    } else if (currentTimeRef.current > 0.25) {
      sendYoutubeCommand(bgIframe, 'seekTo', [currentTimeRef.current, true]);
    }
    window.setTimeout(() => disableYoutubeCaptions(bgIframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(bgIframeRef.current), 1500);
  }, []);

  const handleIframeLoad = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    bridgeConnectedRef.current = false;
    stopHandshake();

    let attempts = 0;
    const pingBridge = () => {
      const currentIframe = iframeRef.current;
      if (!currentIframe || bridgeConnectedRef.current) {
        stopHandshake();
        return;
      }
      attempts += 1;
      initYoutubePlayerBridge(currentIframe, 202);
      if (attempts >= BRIDGE_HANDSHAKE_MAX_ATTEMPTS) {
        stopHandshake();
      }
    };

    pingBridge();
    handshakeTimerRef.current = window.setInterval(
      pingBridge,
      BRIDGE_HANDSHAKE_INTERVAL_MS,
    );

    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 1500);
  }, [stopHandshake]);

  const handleToggleMute = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    setIsMuted((prev) => {
      const next = !prev;
      sendYoutubeCommand(iframe, next ? 'mute' : 'unMute');
      return next;
    });
    showOverlay();
  }, [showOverlay]);

  const seekToSeconds = useCallback(
    (targetSec: number, allowSeekAhead = true) => {
      const dur = durationRef.current;
      const clamped =
        dur > 0 ? Math.min(Math.max(0, targetSec), dur) : Math.max(0, targetSec);
      currentTimeRef.current = clamped;
      setCurrentTime(clamped);
      lastInfoTimeAtRef.current = performance.now();
      extendNativeCover(RESUME_COVER_HOLD_MS);
      sendYoutubeCommand(iframeRef.current, 'seekTo', [
        clamped,
        allowSeekAhead,
      ]);
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [
        clamped,
        allowSeekAhead,
      ]);
      showOverlay(IDLE_HIDE_MS);
    },
    [extendNativeCover, showOverlay],
  );

  const handlePrevAction = useCallback(() => {
    const dur = durationRef.current;
    const threshold =
      dur > 0
        ? Math.min(RESTART_THRESHOLD_SEC, dur / 2)
        : RESTART_THRESHOLD_SEC;

    if (currentTimeRef.current >= threshold) {
      lastCommandAtRef.current = performance.now();
      extendNativeCover(RESUME_COVER_HOLD_MS);
      setCurrentTime(0);
      lastInfoTimeAtRef.current = performance.now();
      sendYoutubeCommand(iframeRef.current, 'seekTo', [0, true]);
      sendYoutubeCommand(iframeRef.current, 'playVideo');
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [0, true]);
      sendYoutubeCommand(bgIframeRef.current, 'playVideo');
      setIsPlaying(true);
      showOverlay(IDLE_HIDE_MS);
      return;
    }

    if (canGoPrevClip) {
      onPrevClip();
    }
  }, [canGoPrevClip, extendNativeCover, onPrevClip, showOverlay]);

  const handleNextAction = useCallback(() => {
    if (!canNextClip) return;
    onNextClip();
  }, [canNextClip, onNextClip]);

  // Smoothly interpolate playback progress between YouTube infoDelivery ticks
  useEffect(() => {
    if (!clip || !isPlaying || isScrubbing || duration <= 0) return;

    let frameId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const deltaSec = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (now - lastInfoTimeAtRef.current > 120) {
        setCurrentTime((prev) => Math.min(durationRef.current, prev + deltaSec));
      }
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [clip, isPlaying, isScrubbing, duration]);

  // Listen to YouTube IFrame API events (state, currentTime, duration, mute, captions)
  useEffect(() => {
    if (!clip) return;

    const handleMessage = (event: MessageEvent) => {
      if (!isYoutubeOrigin(event.origin)) return;
      const win = iframeRef.current?.contentWindow;
      if (!win || event.source !== win) return;

      const data = parseYoutubeMessage(event.data);
      if (!data) return;

      if (!bridgeConnectedRef.current) {
        bridgeConnectedRef.current = true;
        stopHandshake();
      }

      const infoObj =
        typeof data.info === 'object' && data.info ? data.info : null;
      const state =
        typeof data.info === 'number' ? data.info : infoObj?.playerState;

      if (
        data.event === 'onReady' ||
        data.event === 'initialDelivery' ||
        state === 1 ||
        state === 3
      ) {
        disableYoutubeCaptions(iframeRef.current);
      }

      if (infoObj) {
        if (typeof infoObj.duration === 'number' && infoObj.duration > 0) {
          setDuration(infoObj.duration);
        }
        if (
          typeof infoObj.currentTime === 'number' &&
          !isScrubbingRef.current
        ) {
          lastInfoTimeAtRef.current = performance.now();
          setCurrentTime(infoObj.currentTime);
        }
        if (typeof infoObj.muted === 'boolean') {
          setIsMuted(infoObj.muted);
        }
      }

      if (typeof state === 'number') {
        const prevYoutubeState = lastYoutubeStateRef.current;
        lastYoutubeStateRef.current = state;

        const withinCommandGuard =
          performance.now() - lastCommandAtRef.current < COMMAND_SYNC_GUARD_MS;

        if (state === 1) {
          const isInitialStart = !hasStartedRef.current;
          const resumedFromPause =
            hasStartedRef.current &&
            (prevYoutubeState === 2 || awaitingPlayConfirmRef.current);
          awaitingPlayConfirmRef.current = false;
          hasStartedRef.current = true;

          if (isInitialStart) {
            // Hold clean thumbnail briefly while YouTube's initial fade-in settles, then reveal playing iframe
            clearIframeRevealTimer();
            iframeRevealTimerRef.current = window.setTimeout(() => {
              if (isPlayingRef.current && lastYoutubeStateRef.current === 1) {
                setIsIframeVisible(true);
              }
            }, IFRAME_REVEAL_DELAY_MS);
          } else {
            clearIframeRevealTimer();
            setIsIframeVisible(true);
            if (resumedFromPause) {
              nativeCoverUntilRef.current =
                performance.now() + RESUME_COVER_HOLD_MS;
              if (
                !isScrubbingRef.current &&
                !isHoveringControlsRef.current &&
                !isKeyboardFocusRef.current
              ) {
                scheduleHideOverlay(RESUME_COVER_HOLD_MS);
              }
            }
          }

          if (!withinCommandGuard) {
            setIsPlaying(true);
            sendYoutubeCommand(bgIframeRef.current, 'playVideo');
          }
        } else if (state === 3 || state === -1 || state === 5) {
          if (!hasStartedRef.current) {
            clearIframeRevealTimer();
            setIsIframeVisible(false);
          }
        } else if (state === 2) {
          clearIframeRevealTimer();
          clearHideTimer();
          setIsOverlayVisible(true);
          if (!withinCommandGuard) {
            setIsPlaying(false);
            sendYoutubeCommand(bgIframeRef.current, 'pauseVideo');
          }
        } else if (state === 0) {
          awaitingPlayConfirmRef.current = false;
          clearIframeRevealTimer();
          clearHideTimer();
          setIsOverlayVisible(true);
          setIsPlaying(false);
          sendYoutubeCommand(bgIframeRef.current, 'pauseVideo');
          if (durationRef.current > 0) {
            setCurrentTime(durationRef.current);
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [
    clip,
    clearHideTimer,
    clearIframeRevealTimer,
    scheduleHideOverlay,
    stopHandshake,
  ]);

  const getTimeFromPointerX = useCallback((clientX: number): number => {
    const bar = progressBarRef.current;
    const dur = durationRef.current;
    if (!bar || dur <= 0) return 0;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(
      1,
      Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)),
    );
    return ratio * dur;
  }, []);

  // Drag scrubbing on the playback bar
  useEffect(() => {
    if (!isScrubbing) return;

    const handleMove = (event: PointerEvent) => {
      const nextTime = getTimeFromPointerX(event.clientX);
      setScrubTime(nextTime);
      setCurrentTime(nextTime);
      sendYoutubeCommand(iframeRef.current, 'seekTo', [nextTime, false]);
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [nextTime, false]);
    };

    const handleEnd = (event: PointerEvent) => {
      const finalTime = getTimeFromPointerX(event.clientX);
      setIsScrubbing(false);
      setScrubTime(null);
      seekToSeconds(finalTime, true);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [isScrubbing, getTimeFromPointerX, seekToSeconds]);

  // Modal keyboard shortcuts (body scroll lock & focus trap handled by useDialogFocus)
  useEffect(() => {
    if (!clip) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const doc = document as Document & {
          webkitFullscreenElement?: Element | null;
        };
        if (doc.fullscreenElement || doc.webkitFullscreenElement) {
          return;
        }
        if (isFallbackFullscreen) {
          event.preventDefault();
          setIsFallbackFullscreen(false);
          return;
        }
        event.preventDefault();
        onClose();
      } else if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) {
          handleTogglePlay();
        }
      } else if (event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!event.repeat) {
          handleTogglePlay();
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        seekToSeconds(currentTimeRef.current - 5, true);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        seekToSeconds(currentTimeRef.current + 5, true);
      } else if (event.key.toLowerCase() === 'm') {
        event.preventDefault();
        handleToggleMute();
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        handleToggleFullscreen();
      } else if (event.key.toLowerCase() === 'j') {
        event.preventDefault();
        handlePrevAction();
      } else if (event.key.toLowerCase() === 'l') {
        event.preventDefault();
        handleNextAction();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [
    clip,
    onClose,
    isFallbackFullscreen,
    handleTogglePlay,
    handleToggleMute,
    handleToggleFullscreen,
    seekToSeconds,
    handlePrevAction,
    handleNextAction,
  ]);

  const isVertical = clip?.aspect === '9:16';
  const usePortraitLetterboxBlur = isPortrait && !isVertical;
  const displayTime = scrubTime ?? currentTime;
  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (displayTime / duration) * 100)) : 0;
  const overlayShown = !isPlaying || isScrubbing || isOverlayVisible;

  return (
    <AnimatePresence>
      {clip && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm ${
            isFallbackFullscreen ? 'p-0' : 'p-3 sm:p-6'
          }`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className={`relative flex w-full flex-col overflow-hidden bg-[#111113] shadow-2xl ${
              isFallbackFullscreen
                ? 'h-dvh max-h-dvh max-w-none rounded-none border-0 bg-black'
                : `max-h-[92dvh] rounded-xl border border-white/15 ${
                    isVertical || usePortraitLetterboxBlur
                      ? 'max-w-[min(420px,calc(74dvh*9/16))]'
                      : 'max-w-[min(56rem,calc(74dvh*16/9))]'
                  }`
            }`}
          >
            {/* Modal Header */}
            {!isFallbackFullscreen && (
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="truncate font-display text-sm font-semibold text-white sm:text-base"
                >
                  {clip.title}
                </h2>
                <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {clip.trackCode} · {clip.role} · {clip.year} · {clip.aspect}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={getYoutubeWatchUrl(clip.youtubeId, clip.aspect)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" />
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close video modal"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-white/5 text-zinc-200 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            )}

            {/* Player Stage: Custom Center Controller Overlay + Bottom Seek Bar covering native YouTube chrome */}
            <div
              ref={playerStageRef}
              role="region"
              aria-label={`${clip.title} 사운드 플레이어`}
              tabIndex={0}
              onFocus={(event) => {
                const isKeyboard =
                  event.target instanceof HTMLElement &&
                  event.target.matches(':focus-visible');
                isKeyboardFocusRef.current = isKeyboard;
                setIsOverlayVisible(true);
                if (
                  isKeyboard ||
                  !isPlayingRef.current ||
                  isScrubbingRef.current ||
                  isHoveringControlsRef.current
                ) {
                  clearHideTimer();
                } else {
                  scheduleHideOverlay(IDLE_HIDE_MS);
                }
              }}
              onBlur={(event) => {
                if (
                  event.currentTarget.contains(
                    event.relatedTarget as Node | null,
                  )
                ) {
                  return;
                }
                isKeyboardFocusRef.current = false;
                if (
                  !isPointerInsideRef.current &&
                  !isHoveringControlsRef.current
                ) {
                  hideOverlayRespectingNativeCover();
                } else if (
                  isPlayingRef.current &&
                  !isScrubbingRef.current &&
                  !isHoveringControlsRef.current
                ) {
                  scheduleHideOverlay(IDLE_HIDE_MS);
                }
              }}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  event.target === event.currentTarget
                ) {
                  event.preventDefault();
                  handleTogglePlay();
                  return;
                }
                if (
                  event.key === 'Tab' ||
                  event.key === 'ArrowLeft' ||
                  event.key === 'ArrowRight'
                ) {
                  isKeyboardFocusRef.current = true;
                  setIsOverlayVisible(true);
                  clearHideTimer();
                }
              }}
              onPointerEnter={(event) => {
                lastPointerTypeRef.current = event.pointerType;
                if (event.pointerType !== 'touch') {
                  isPointerInsideRef.current = true;
                  showOverlay(IDLE_HIDE_MS);
                }
              }}
              onPointerMove={(event) => {
                lastPointerTypeRef.current = event.pointerType;
                if (event.pointerType !== 'touch') {
                  isPointerInsideRef.current = true;
                  showOverlay(IDLE_HIDE_MS);
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== 'touch') {
                  isPointerInsideRef.current = false;
                  isHoveringControlsRef.current = false;
                  hideOverlayRespectingNativeCover();
                }
              }}
              onPointerDown={(event) => {
                lastPointerTypeRef.current = event.pointerType;
                isKeyboardFocusRef.current = false;
              }}
              onClick={handleStageClick}
              className={`relative w-full select-none touch-manipulation overflow-hidden bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60 ${
                isPlaying && !overlayShown ? 'cursor-none' : 'cursor-pointer'
              } ${
                isFullscreen
                  ? 'flex-1 h-full'
                  : isVertical || usePortraitLetterboxBlur
                    ? 'aspect-[9/16]'
                    : 'aspect-video'
              }`}
            >
              {usePortraitLetterboxBlur ? (
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060608]">
                  {/* Blurred ambient video backdrop covering top/bottom letterbox bars in portrait */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <ThumbnailImage
                      youtubeId={clip.youtubeId}
                      localThumbnail={clip.localThumbnail}
                      alt=""
                      loading="eager"
                      className="h-full w-full scale-110 object-cover opacity-55 blur-2xl brightness-[0.6]"
                    />
                    <iframe
                      ref={bgIframeRef}
                      key={`${clip.id}-modal-bg`}
                      src={getYoutubePreviewEmbedUrl(clip.youtubeId)}
                      title=""
                      aria-hidden="true"
                      tabIndex={-1}
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      onLoad={handleBgIframeLoad}
                      className={`pointer-events-none absolute left-1/2 top-1/2 aspect-video h-full w-auto min-w-full max-w-none -translate-x-1/2 -translate-y-1/2 scale-110 border-0 blur-2xl brightness-[0.65] transition-opacity duration-300 ${
                        isIframeVisible ? 'opacity-80' : 'opacity-0'
                      }`}
                    />
                    <div className="absolute inset-0 bg-black/25" />
                  </div>

                  {/* Crisp centered 16:9 stage */}
                  <div className="relative z-10 aspect-video w-full overflow-hidden border-y border-white/12 bg-black shadow-2xl">
                    <ThumbnailImage
                      youtubeId={clip.youtubeId}
                      localThumbnail={clip.localThumbnail}
                      alt={clip.title}
                      loading="eager"
                      className="h-full w-full object-cover"
                    />
                    <iframe
                      ref={iframeRef}
                      key={clip.id}
                      src={getYoutubeModalEmbedUrl(clip.youtubeId, clip.aspect)}
                      title={clip.title}
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      onLoad={handleIframeLoad}
                      className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-300 ${
                        isIframeVisible ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <ThumbnailImage
                    youtubeId={clip.youtubeId}
                    localThumbnail={clip.localThumbnail}
                    alt={clip.title}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                  <iframe
                    ref={iframeRef}
                    key={clip.id}
                    src={getYoutubeModalEmbedUrl(clip.youtubeId, clip.aspect)}
                    title={clip.title}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    onLoad={handleIframeLoad}
                    className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-300 ${
                      isIframeVisible ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              )}

              {/* Double-tap / double-click ±5s seek visual feedback */}
              <SeekFeedbackOverlay feedback={seekFeedback} />

              {/* Bottom Playback Bar Overlay — synchronized with native-like show/persist UX */}
              <div
                onClick={(event) => event.stopPropagation()}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') {
                    isHoveringControlsRef.current = true;
                    clearHideTimer();
                  }
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType !== 'touch') {
                    isHoveringControlsRef.current = false;
                    if (
                      isPlayingRef.current &&
                      !isScrubbingRef.current &&
                      !isKeyboardFocusRef.current
                    ) {
                      scheduleHideOverlay(IDLE_HIDE_MS);
                    }
                  }
                }}
                className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-2.5 pt-8 transition-opacity duration-200 sm:px-4 ${
                  overlayShown ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                {/* Seekable Progress Track */}
                <div
                  ref={progressBarRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="재생 위치 탐색"
                  aria-valuemin={0}
                  aria-valuemax={Math.floor(duration)}
                  aria-valuenow={Math.floor(displayTime)}
                  onPointerDown={(event) => {
                    if (event.pointerType === 'mouse' && event.button !== 0) {
                      return;
                    }
                    event.stopPropagation();
                    if (duration <= 0) return;
                    const target = getTimeFromPointerX(event.clientX);
                    setIsScrubbing(true);
                    setScrubTime(target);
                    setCurrentTime(target);
                    sendYoutubeCommand(iframeRef.current, 'seekTo', [
                      target,
                      false,
                    ]);
                    sendYoutubeCommand(bgIframeRef.current, 'seekTo', [
                      target,
                      false,
                    ]);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowLeft') {
                      event.preventDefault();
                      seekToSeconds(currentTime - 5, true);
                    } else if (event.key === 'ArrowRight') {
                      event.preventDefault();
                      seekToSeconds(currentTime + 5, true);
                    }
                  }}
                  className="group/bar relative flex h-5 w-full cursor-pointer touch-none items-center"
                >
                  <div className="relative h-1 w-full rounded-full bg-white/25 transition-all group-hover/bar:h-1.5">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-[#E5484D]"
                      style={{ width: `${progressPercent}%` }}
                    />
                    <div
                      className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow transition-transform ${
                        isScrubbing
                          ? 'scale-125'
                          : 'scale-0 group-hover/bar:scale-100'
                      }`}
                      style={{ left: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Playback Controls Row */}
                <div className="mt-1 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-pressed={isPlaying}
                      aria-label={isPlaying ? '일시정지' : '재생'}
                      title={isPlaying ? '일시정지 (Space / K)' : '재생 (Space / K)'}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-100 transition-colors hover:bg-white/15"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? '음소거 해제' : '음소거'}
                      title={isMuted ? '음소거 해제 (M)' : '음소거 (M)'}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-200 transition-colors hover:bg-white/15 hover:text-white"
                    >
                      {isMuted ? (
                        <VolumeX className="h-3.5 w-3.5 text-[#E5484D]" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <span className="font-mono text-[11px] tabular-nums text-zinc-200">
                      {formatShortTime(displayTime)}
                      <span className="mx-1 text-zinc-500">/</span>
                      <span className="text-zinc-400">
                        {formatShortTime(duration)}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      aria-label={isFullscreen ? '전체화면 종료' : '전체화면'}
                      title={isFullscreen ? '전체화면 종료' : '전체화면'}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-200 transition-colors hover:bg-white/15 hover:text-white"
                    >
                      {isFullscreen ? (
                        <Minimize className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Planning Note & Archive Link Footer */}
            {!isFallbackFullscreen && (clip.description || clip.moreUrl) && (
              <div className="flex flex-col gap-2 border-t border-white/10 bg-[#0D0D10] px-4 py-2.5 text-xs leading-relaxed text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
                <span>{clip.description}</span>
                {clip.moreUrl && (
                  <a
                    href={clip.moreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-zinc-200 transition-colors hover:text-white"
                  >
                    <span>{clip.moreLabel ?? '더보기'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

---

## `src/data/portfolio.ts`

```ts
import type {
  PortfolioCategory,
  PortfolioItem,
  TimelineClip,
  TrackCategory,
  TrackMeta,
} from '../types/portfolio';

export const TRACKS: TrackMeta[] = [
  {
    id: 'production',
    code: 'V1',
    label: 'Production',
    description: '기획부터 촬영, 편집까지 전 과정을 단독으로 진행한 영상 프로젝트.',
  },
  {
    id: 'short-form',
    code: 'V2',
    label: 'Short Form',
    description: '트렌드를 반영하는 개인 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'video-journalist',
    code: 'V3',
    label: 'Video Journalist',
    description: '3개월간 200여개의 현장영상 제작.',
    moreUrl:
      'https://youtube.com/playlist?list=PLzblbroPB2mAHkZIfTy3tnldp6U2LHedf',
    moreLabel: '현장영상 재생목록 더보기',
  },
  {
    id: 'motion-2d',
    code: 'V4',
    label: 'Motion & 2D',
    description: '현업으로 진행하고 있는 2D 모션·교육영상 포트폴리오.',
  },
];

export const TRACK_MAP: Record<TrackCategory, TrackMeta> = TRACKS.reduce(
  (acc, track) => {
    acc[track.id] = track;
    return acc;
  },
  {} as Record<TrackCategory, TrackMeta>,
);

export const CATEGORY_OPTIONS: Array<{
  id: PortfolioCategory;
  label: string;
  code?: string;
}> = [
  { id: 'all', label: 'All' },
  ...TRACKS.map((t) => ({ id: t.id, label: t.label, code: t.code })),
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'prod-01',
    title: '기획·촬영·편집 단독 진행',
    client: 'TK Studio',
    role: '기획 · 촬영 · 편집',
    year: '2026',
    category: 'production',
    aspect: '16:9',
    youtubeId: 'nP6Vxgnw_JM',
    localThumbnail: '/thumbnails/production-01.webp',
    previewStartSec: 38,
    previewDuration: 205,
    runtimeLabel: '03:25',
    description:
      '기획부터 촬영, 편집까지 전 과정을 단독으로 진행한 영상 프로젝트.',
  },
  {
    id: 'short-01',
    title: '직접 출연하는 맛집 리뷰 영상',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2026',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: '2gHBoqwmkmM',
    localThumbnail: '/thumbnails/short-form-01.webp',
    previewDuration: 18,
    runtimeLabel: '00:18',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 맛집 리뷰 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'vj-01',
    title: '협업없이 촬영/취재/편집',
    client: 'Video Journalist',
    role: '취재 · 촬영 · 편집',
    year: '2025',
    category: 'video-journalist',
    aspect: '16:9',
    youtubeId: '-7dyDPKh2pc',
    localThumbnail: '/thumbnails/video-journalist-01.webp',
    previewStartSec: 208,
    previewDuration: 331,
    runtimeLabel: '05:31',
    description:
      '3개월간 200여 개의 현장영상을 협업 없이 단독 촬영·취재·편집으로 제작.',
    moreUrl:
      'https://youtube.com/playlist?list=PLzblbroPB2mAHkZIfTy3tnldp6U2LHedf',
    moreLabel: '재생목록 더보기',
  },
  {
    id: 'motion-01',
    title: '현업으로 하고있는 교육영상 포트폴리오',
    client: 'Motion & 2D',
    role: '2D 모션 · 편집',
    year: '2026',
    category: 'motion-2d',
    aspect: '16:9',
    youtubeId: 'VMWF5mPE1m4',
    localThumbnail: '/thumbnails/motion-2d-01.webp',
    previewDuration: 44,
    runtimeLabel: '00:44',
    description:
      '현업에서 제작하고 있는 2D 모션 그래픽 기반 교육영상 포트폴리오.',
  },
  {
    id: 'short-02',
    title: '제주 SNS맛집 자매국수',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'pg19mkztH4c',
    localThumbnail: '/thumbnails/short-form-16.webp',
    previewDuration: 15,
    runtimeLabel: '00:15',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-03',
    title: '반월당 아재성지 한국식 초밥?!',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'hIKyOX2Bw-8',
    localThumbnail: '/thumbnails/short-form-19.webp',
    previewDuration: 27,
    runtimeLabel: '00:27',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-04',
    title: '이거 어캐함',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2025',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'dvfoxLb3u0w',
    localThumbnail: '/thumbnails/short-form-04.webp',
    previewDuration: 14,
    runtimeLabel: '00:14',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-05',
    title: '남자들끼리 막창먹는 영상',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'XE1KJIMIscM',
    localThumbnail: '/thumbnails/short-form-09.webp',
    previewDuration: 20,
    runtimeLabel: '00:20',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-06',
    title: '여기 한물간데 아이가',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'LIj51h3fkwM',
    localThumbnail: '/thumbnails/short-form-12.webp',
    previewDuration: 17,
    runtimeLabel: '00:17',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-07',
    title: '내돈내산 반월당역 5번출구에서 190걸음, 진짜 중식을 맛보고싶다면',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'oXkaWkfQeGM',
    localThumbnail: '/thumbnails/short-form-20.webp',
    previewDuration: 27,
    runtimeLabel: '00:27',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-08',
    title: '대구 야외웨딩 세군데 3초컷',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2023',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'fMpoHfgXgZA',
    localThumbnail: '/thumbnails/short-form-27.webp',
    previewDuration: 3,
    runtimeLabel: '00:03',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-09',
    title: '발리 공항 캡슐호텔',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: '-QCXXLEbZ78',
    localThumbnail: '/thumbnails/short-form-10.webp',
    previewDuration: 17,
    runtimeLabel: '00:17',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-10',
    title: '요새 누가 부산에서 국밥먹노',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: '7T9lwNAAcmQ',
    localThumbnail: '/thumbnails/short-form-15.webp',
    previewDuration: 17,
    runtimeLabel: '00:17',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-11',
    title: '비싸면 맛있다',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: '0vJZiB1-DCs',
    localThumbnail: '/thumbnails/short-form-05.webp',
    previewDuration: 16,
    runtimeLabel: '00:16',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-12',
    title: '내돈내산 가창에 차로 줄서는 만두맛집',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'c3ZFt7vN0As',
    localThumbnail: '/thumbnails/short-form-18.webp',
    previewDuration: 17,
    runtimeLabel: '00:17',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-13',
    title: '쉐이크 이게뭔데',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: '6NHZH3e6bTY',
    localThumbnail: '/thumbnails/short-form-08.webp',
    previewDuration: 22,
    runtimeLabel: '00:22',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-14',
    title: '이거먹고 배가부르겠어?',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2026',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'EitLI2z5Y_g',
    localThumbnail: '/thumbnails/short-form-02.webp',
    previewDuration: 13,
    runtimeLabel: '00:13',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-15',
    title: '저 해물별로 안좋아합니다',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'yR-nGwK1a5g',
    localThumbnail: '/thumbnails/short-form-07.webp',
    previewDuration: 14,
    runtimeLabel: '00:14',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-16',
    title: '남자넷이 브로맨스 여행',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'njYoBVnkWqc',
    localThumbnail: '/thumbnails/short-form-21.webp',
    previewDuration: 21,
    runtimeLabel: '00:21',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-17',
    title: '그저 차를타고 남해의 한 대교를 지나는 영상',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2023',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'GMiaPFlKmE8',
    localThumbnail: '/thumbnails/short-form-29.webp',
    previewDuration: 7,
    runtimeLabel: '00:07',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-18',
    title: '경상도 아재에겐 너무 어려운 갬성카페',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'w0ebkPlqo70',
    localThumbnail: '/thumbnails/short-form-17.webp',
    previewDuration: 13,
    runtimeLabel: '00:13',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-19',
    title: '과연 얼마나 짤까?',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'kWRQzlBL9tM',
    localThumbnail: '/thumbnails/short-form-06.webp',
    previewDuration: 30,
    runtimeLabel: '00:30',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-20',
    title: '제주도 갬성깨페',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'RWXIqBZi6vA',
    localThumbnail: '/thumbnails/short-form-14.webp',
    previewDuration: 12,
    runtimeLabel: '00:12',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-21',
    title: '한옥마을 없는 전주여행 30초 요약',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2023',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'V9oK5aBnaaA',
    localThumbnail: '/thumbnails/short-form-25.webp',
    previewDuration: 30,
    runtimeLabel: '00:30',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-22',
    title: '국내에서 느끼는 동남아, 통영 드레피인',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'Dpoe3MXksGg',
    localThumbnail: '/thumbnails/short-form-23.webp',
    previewDuration: 60,
    runtimeLabel: '01:00',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-23',
    title: '제주도 수국축제 낼모레 끝나네',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: '8XZaRfyhtlU',
    localThumbnail: '/thumbnails/short-form-13.webp',
    previewDuration: 12,
    runtimeLabel: '00:12',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-24',
    title: '4월초 대구 벚꽃 만개 스팟은?',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2026',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'vN5b43w7mG0',
    localThumbnail: '/thumbnails/short-form-03.webp',
    previewDuration: 15,
    runtimeLabel: '00:15',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-25',
    title: '프로포즈 3초 요약',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'dnXSWvL2DtA',
    localThumbnail: '/thumbnails/short-form-24.webp',
    previewDuration: 4,
    runtimeLabel: '00:04',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-26',
    title: '2024 대구치맥페스티벌🐥🍻',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'Q6SETzK2OZM',
    localThumbnail: '/thumbnails/short-form-22.webp',
    previewDuration: 27,
    runtimeLabel: '00:27',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-27',
    title: '2023 진주 유등축제 (개천 예술제) 유람선 후기 1분 요약',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2023',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'RH5A7rcw0EI',
    localThumbnail: '/thumbnails/short-form-26.webp',
    previewDuration: 56,
    runtimeLabel: '00:56',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-28',
    title: '비싼데가 좋네',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2024',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'wGoD8HBIqRo',
    localThumbnail: '/thumbnails/short-form-11.webp',
    previewDuration: 19,
    runtimeLabel: '00:19',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
  {
    id: 'short-29',
    title: '그저 보라카이에 미친듯이 비가오는 영상',
    client: 'Biggam Couple',
    role: '기획 · 출연 · 편집',
    year: '2023',
    category: 'short-form',
    aspect: '9:16',
    youtubeId: 'd3w7nU2gC6Y',
    localThumbnail: '/thumbnails/short-form-28.webp',
    previewDuration: 2,
    runtimeLabel: '00:02',
    description:
      '트렌드를 반영해 직접 기획·출연·편집한 9:16 세로형 숏폼 프로젝트.',
    moreUrl: 'https://www.youtube.com/@biggam_couple/shorts',
    moreLabel: 'Shorts 더보기',
  },
];

/** Maximum playback slice per clip on the master preview timeline (seconds). */
export const MAX_TIMELINE_CLIP_SEC = 30;

/** Builds sequential multi-track timeline clips for the selected category filter. */
export function buildTimelineClips(
  category: PortfolioCategory,
  items: PortfolioItem[] = PORTFOLIO_ITEMS,
): { clips: TimelineClip[]; totalDuration: number } {
  const source =
    category === 'all'
      ? items
      : items.filter((item) => item.category === category);

  let cursor = 0;
  const clips: TimelineClip[] = source.map((item) => {
    const track = TRACK_MAP[item.category];
    const rawDuration = Math.max(2, Number(item.previewDuration) || 8);
    const duration = Math.min(rawDuration, MAX_TIMELINE_CLIP_SEC);
    const startSec = cursor;
    const endSec = cursor + duration;
    cursor = endSec;
    return {
      ...item,
      previewDuration: duration,
      trackCode: track.code,
      trackLabel: track.label,
      startSec,
      endSec,
    };
  });

  return {
    clips,
    totalDuration: Math.max(cursor, 1),
  };
}
```

---

## `src/hooks/useDialogFocus.ts`

```ts
import { useEffect, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Accessible dialog focus manager:
 * - Saves previously focused element and restores focus on close
 * - Moves initial focus inside the dialog container
 * - Traps Tab / Shift+Tab cycling within the dialog
 * - Locks body scrolling while open
 */
export function useDialogFocus(
  isOpen: boolean,
  containerRef: RefObject<HTMLElement | null>,
  options?: { lockScroll?: boolean },
) {
  const lockScroll = options?.lockScroll ?? true;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    if (lockScroll) {
      document.body.style.overflow = 'hidden';
    }

    const focusInitial = window.requestAnimationFrame(() => {
      const container = containerRef.current;
      if (!container) return;
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length > 0) {
        focusables[0].focus({ preventScroll: true });
      } else {
        container.focus({ preventScroll: true });
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;

      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusInitial);
      window.removeEventListener('keydown', handleKeyDown);
      if (lockScroll) {
        document.body.style.overflow = previousOverflow;
      }
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [isOpen, containerRef, lockScroll]);
}
```

---

## `src/hooks/useDoubleTapSeek.ts`

```ts
import { useCallback, useEffect, useRef, useState } from 'react';

export interface SeekFeedbackState {
  side: 'left' | 'right';
  totalSec: number;
  key: number;
}

interface UseDoubleTapSeekOptions {
  seekStepSec?: number;
  doubleTapWindowMs?: number;
  feedbackDurationMs?: number;
  onSeek: (deltaSec: number) => void;
  onSingleTap: () => void;
}

/**
 * Handles YouTube-style left/right edge double-tap (±5s) vs center single-tap
 * interaction with cumulative visual feedback state.
 */
export function useDoubleTapSeek({
  seekStepSec = 5,
  doubleTapWindowMs = 320,
  feedbackDurationMs = 750,
  onSeek,
  onSingleTap,
}: UseDoubleTapSeekOptions) {
  const singleClickTimerRef = useRef<number | null>(null);
  const seekFeedbackTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ side: 'left' | 'right'; at: number } | null>(
    null,
  );
  const [seekFeedback, setSeekFeedback] = useState<SeekFeedbackState | null>(
    null,
  );

  const clearSingleClickTimer = useCallback(() => {
    if (singleClickTimerRef.current !== null) {
      window.clearTimeout(singleClickTimerRef.current);
      singleClickTimerRef.current = null;
    }
  }, []);

  const clearSeekFeedbackTimer = useCallback(() => {
    if (seekFeedbackTimerRef.current !== null) {
      window.clearTimeout(seekFeedbackTimerRef.current);
      seekFeedbackTimerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearSingleClickTimer();
    clearSeekFeedbackTimer();
    lastTapRef.current = null;
    setSeekFeedback(null);
  }, [clearSeekFeedbackTimer, clearSingleClickTimer]);

  const showSeekFeedback = useCallback(
    (deltaSec: number) => {
      const side: 'left' | 'right' = deltaSec < 0 ? 'left' : 'right';
      setSeekFeedback((prev) => ({
        side,
        totalSec:
          prev && prev.side === side
            ? prev.totalSec + Math.abs(deltaSec)
            : Math.abs(deltaSec),
        key: Date.now(),
      }));
      clearSeekFeedbackTimer();
      seekFeedbackTimerRef.current = window.setTimeout(() => {
        setSeekFeedback(null);
      }, feedbackDurationMs);
    },
    [clearSeekFeedbackTimer, feedbackDurationMs],
  );

  const handleStageClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const ratio =
        rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0.5;
      const side: 'left' | 'right' | 'center' =
        ratio <= 0.32 ? 'left' : ratio >= 0.68 ? 'right' : 'center';

      if (side === 'center') {
        clearSingleClickTimer();
        lastTapRef.current = null;
        onSingleTap();
        return;
      }

      const now = performance.now();
      if (
        lastTapRef.current &&
        lastTapRef.current.side === side &&
        now - lastTapRef.current.at <= doubleTapWindowMs
      ) {
        clearSingleClickTimer();
        lastTapRef.current = { side, at: now };
        const delta = side === 'left' ? -seekStepSec : seekStepSec;
        onSeek(delta);
        showSeekFeedback(delta);
        return;
      }

      lastTapRef.current = { side, at: now };
      clearSingleClickTimer();
      singleClickTimerRef.current = window.setTimeout(() => {
        singleClickTimerRef.current = null;
        onSingleTap();
      }, doubleTapWindowMs);
    },
    [
      clearSingleClickTimer,
      doubleTapWindowMs,
      onSeek,
      onSingleTap,
      seekStepSec,
      showSeekFeedback,
    ],
  );

  useEffect(() => reset, [reset]);

  return {
    seekFeedback,
    handleStageClick,
    showSeekFeedback,
    reset,
  };
}
```

---

## `src/hooks/useFullscreen.ts`

```ts
import { useCallback, useEffect, useState, type RefObject } from 'react';

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

interface UseFullscreenOptions {
  /** Whether Escape key should exit fallback fullscreen directly (default: true). */
  handleEscape?: boolean;
}

/**
 * Manages native Fullscreen API with automatic viewport-fixed fallback for iOS Safari
 * and browsers where element-level requestFullscreen is unavailable or rejected.
 */
export function useFullscreen(
  targetRef: RefObject<HTMLElement | null>,
  { handleEscape = true }: UseFullscreenOptions = {},
) {
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isFallbackFullscreen, setIsFallbackFullscreen] = useState(false);

  const isFullscreen = isNativeFullscreen || isFallbackFullscreen;

  const exitFullscreen = useCallback(() => {
    const doc = document as FullscreenDocument;
    if (doc.fullscreenElement && doc.exitFullscreen) {
      void doc.exitFullscreen().catch(() => {});
    } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
      void doc.webkitExitFullscreen();
    }
    setIsFallbackFullscreen(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const stage = targetRef.current as FullscreenElement | null;
    const doc = document as FullscreenDocument;
    const activeFs = doc.fullscreenElement ?? doc.webkitFullscreenElement;

    if (activeFs) {
      exitFullscreen();
      return;
    }

    if (isFallbackFullscreen) {
      setIsFallbackFullscreen(false);
      return;
    }

    if (stage?.requestFullscreen) {
      void stage.requestFullscreen().catch(() => {
        setIsFallbackFullscreen(true);
      });
    } else if (stage?.webkitRequestFullscreen) {
      try {
        const result = stage.webkitRequestFullscreen();
        if (result && typeof (result as Promise<void>).catch === 'function') {
          void (result as Promise<void>).catch(() => {
            setIsFallbackFullscreen(true);
          });
        }
      } catch {
        setIsFallbackFullscreen(true);
      }
    } else {
      setIsFallbackFullscreen(true);
    }
  }, [exitFullscreen, isFallbackFullscreen, targetRef]);

  useEffect(() => {
    const syncFullscreen = () => {
      const doc = document as FullscreenDocument;
      const activeFs = doc.fullscreenElement ?? doc.webkitFullscreenElement;
      const nativeActive = Boolean(activeFs && activeFs === targetRef.current);
      setIsNativeFullscreen(nativeActive);
      if (nativeActive) {
        setIsFallbackFullscreen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (handleEscape && event.key === 'Escape' && isFallbackFullscreen) {
        event.preventDefault();
        setIsFallbackFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    if (handleEscape) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
      if (handleEscape) {
        window.removeEventListener('keydown', onKeyDown);
      }
    };
  }, [handleEscape, isFallbackFullscreen, targetRef]);

  return {
    isFullscreen,
    isNativeFullscreen,
    isFallbackFullscreen,
    toggleFullscreen,
    exitFullscreen,
    setIsFallbackFullscreen,
  };
}
```

---

## `src/hooks/useIsPortrait.ts`

```ts
import { useEffect, useState } from 'react';

/** Tracks whether the current viewport is in portrait orientation. */
export function useIsPortrait(): boolean {
  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(orientation: portrait)').matches ||
        window.innerHeight > window.innerWidth
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(orientation: portrait)');
    const syncOrientation = () => {
      setIsPortrait(mql.matches || window.innerHeight > window.innerWidth);
    };
    syncOrientation();
    mql.addEventListener('change', syncOrientation);
    window.addEventListener('resize', syncOrientation);
    return () => {
      mql.removeEventListener('change', syncOrientation);
      window.removeEventListener('resize', syncOrientation);
    };
  }, []);

  return isPortrait;
}
```

---

## `src/hooks/usePortfolioStore.ts`

```ts
import { useCallback, useEffect, useState } from 'react';
import { PORTFOLIO_ITEMS, TRACK_MAP } from '../data/portfolio';
import type { PortfolioItem } from '../types/portfolio';

const STORAGE_KEY = 'tk_studio_portfolio_items_v1';

function isValidItem(candidate: unknown): candidate is PortfolioItem {
  if (!candidate || typeof candidate !== 'object') return false;
  const item = candidate as Partial<PortfolioItem>;
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.youtubeId === 'string' &&
    typeof item.category === 'string' &&
    item.category in TRACK_MAP &&
    (item.aspect === '16:9' || item.aspect === '9:16')
  );
}

function loadInitialItems(): { items: PortfolioItem[]; isCustomized: boolean } {
  if (typeof window === 'undefined') {
    return { items: PORTFOLIO_ITEMS, isCustomized: false };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { items: PORTFOLIO_ITEMS, isCustomized: false };
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isValidItem)) {
      return { items: parsed, isCustomized: true };
    }
  } catch {
    // Fall back to default items when storage is unavailable or corrupted
  }

  return { items: PORTFOLIO_ITEMS, isCustomized: false };
}

export function usePortfolioStore() {
  const initial = loadInitialItems();
  const [items, setItems] = useState<PortfolioItem[]>(initial.items);
  const [isCustomized, setIsCustomized] = useState<boolean>(
    initial.isCustomized,
  );

  useEffect(() => {
    if (!isCustomized) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, isCustomized]);

  const addItem = useCallback((newItem: Omit<PortfolioItem, 'id'>) => {
    const id = `${newItem.category}-${Date.now().toString(36)}`;
    setItems((prev) => [...prev, { ...newItem, id }]);
    setIsCustomized(true);
  }, []);

  const updateItem = useCallback((updated: PortfolioItem) => {
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
    setIsCustomized(true);
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setIsCustomized(true);
  }, []);

  const resetItems = useCallback(() => {
    setItems(PORTFOLIO_ITEMS);
    setIsCustomized(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }, []);

  const exportJson = useCallback(() => {
    return JSON.stringify(items, null, 2);
  }, [items]);

  return {
    items,
    isCustomized,
    addItem,
    updateItem,
    deleteItem,
    resetItems,
    exportJson,
  };
}
```

---

## `src/hooks/useScrollDirection.ts`

```ts
import { useEffect, useRef, useState } from 'react';

export type ScrollDirection = 'up' | 'down';

interface UseScrollDirectionOptions {
  threshold?: number;
  topOffset?: number;
}

export function useScrollDirection({
  threshold = 12,
  topOffset = 64,
}: UseScrollDirectionOptions = {}) {
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      setAtTop(currentY <= 16);

      if (currentY <= topOffset) {
        setHidden(false);
        lastScrollY.current = currentY;
        return;
      }

      const delta = currentY - lastScrollY.current;
      if (Math.abs(delta) < threshold) {
        return;
      }

      setHidden(delta > 0);
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold, topOffset]);

  return { hidden, atTop };
}
```

---

## `src/index.css`

```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-display: "Outfit", "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --color-studio-bg: #09090b;
  --color-studio-surface: #111113;
  --color-studio-elevated: #18181b;
  --color-studio-accent: #e5484d;
}

@layer base {
  html {
    font-family: var(--font-sans);
    scroll-behavior: smooth;
    color-scheme: dark;
    background-color: #09090b;
  }

  h1,
  h2,
  h3,
  h4 {
    font-family: var(--font-display);
  }

  :where(a, button, input, select, textarea, [tabindex]):focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.7);
    outline-offset: 2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Responsive Studio Workspace:
   - Wide desktop (>= 1024px) OR mobile landscape (>= 640px & landscape):
     Selected Works docks on the right side and aligns its top/bottom edges
     exactly to the Program Monitor + Timeline column.
   - Standard landscape viewports (16:9, 16:10, 4:3 with height >= 600px):
     Viewport-fitted layout with zero vertical scroll; Program Monitor scales
     cleanly inside remaining height while keeping 16:9 framing.
   - Shorter viewports (height < 600px) or portrait:
     Reverts to natural aspect-video height with vertical scrolling. */
:root {
  --studio-track-h: 3.5rem;
}

.studio-shell {
  display: flex;
  min-height: 100dvh;
  flex-direction: column;
}

.studio-main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
}

.studio-workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.studio-main-col {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1rem;
}

.studio-monitor-card {
  display: flex;
  flex-direction: column;
}

.studio-monitor-stage {
  aspect-ratio: 16 / 9;
}

.studio-bin-slot {
  min-width: 0;
}

.studio-bin-list {
  max-height: none;
}

@media (min-width: 1024px), (min-width: 640px) and (orientation: landscape) {
  .studio-workspace {
    grid-template-columns: minmax(0, 1fr) 310px;
    gap: 1.25rem;
    align-items: stretch;
  }

  .studio-bin-slot {
    position: relative;
    min-height: 0;
  }

  .studio-bin {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
  }

  .studio-bin-list {
    flex: 1 1 0%;
    min-height: 0;
    max-height: none;
    overflow-y: auto;
    overflow-x: hidden;
  }
}

@media (min-width: 1280px) {
  .studio-workspace {
    grid-template-columns: minmax(0, 1fr) 360px;
    gap: 1.5rem;
  }
}

/* No vertical scroll on standard landscape viewports (16:9, 16:10, 4:3);
   scroll automatically resumes when viewport height drops below 600px. */
@media (min-width: 768px) and (orientation: landscape) and (min-height: 600px) {
  .studio-shell {
    height: 100dvh;
    overflow: hidden;
  }

  .studio-main {
    min-height: 0;
    padding-top: 4.5rem;
    padding-bottom: 1rem;
  }

  .studio-workspace {
    flex: 0 1 auto;
    min-height: 0;
    max-height: 100%;
  }

  .studio-main-col {
    min-height: 0;
    max-height: 100%;
    gap: 0.75rem;
  }

  .studio-monitor-card {
    flex: 0 1 auto;
    min-height: 0;
  }

  .studio-monitor-stage {
    flex: 0 1 auto;
    min-height: 0;
  }

  .studio-footer-inner {
    padding-top: 0.875rem;
    padding-bottom: 0.875rem;
  }
}

@media (min-width: 768px) and (orientation: landscape) and (min-height: 600px) and (max-height: 860px) {
  :root {
    --studio-track-h: 2.625rem;
  }

  .studio-main {
    padding-top: 4.25rem;
    padding-bottom: 0.75rem;
  }

  .studio-footer-inner {
    padding-top: 0.625rem;
    padding-bottom: 0.625rem;
  }
}

/* Portrait & mobile vertical UX:
   Compact mini-timeline + pinned monitor/timeline on top,
   maximizing vertical space below for the independently scrollable Selected Works list. */
@media (max-width: 1023px) and (orientation: portrait), (max-width: 639px) {
  :root {
    --studio-track-h: 0.9375rem;
  }

  .studio-positioning-strip {
    display: none;
  }

  .studio-main-col {
    gap: 0.375rem;
  }

  .studio-monitor-topbar {
    padding: 0.25rem 0.625rem;
  }

  .studio-monitor-deck {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.375rem 0.625rem;
  }

  .studio-monitor-eyebrow,
  .studio-monitor-desc {
    display: none;
  }

  .studio-monitor-title {
    font-size: 0.8125rem;
    line-height: 1.15rem;
  }

  .studio-timeline-header {
    padding: 0.2rem 0.625rem;
  }

  .studio-timeline-hint {
    display: none;
  }

  .studio-timeline-grid {
    grid-template-columns: 38px minmax(0, 1fr);
  }

  .studio-timeline-ruler-btn,
  .studio-timeline-ruler {
    height: 0.9375rem;
  }

  .studio-timeline-ruler-btn {
    padding-left: 0.25rem;
    padding-right: 0.25rem;
    justify-content: center;
  }

  .studio-timeline-tracks-text {
    font-size: 7px;
    letter-spacing: 0.04em;
  }

  .studio-timeline-track-btn {
    padding-left: 0.25rem;
    padding-right: 0.25rem;
    justify-content: center;
  }

  .studio-timeline-track-code {
    padding: 0 0.2rem;
    font-size: 8px;
    line-height: 0.75rem;
  }

  .studio-timeline-track-label {
    display: none;
  }

  .studio-timeline-clip {
    top: 1px;
    bottom: 1px;
    border-radius: 3px;
  }

  .studio-timeline-clip-thumb,
  .studio-timeline-clip-aspect {
    display: none;
  }

  .studio-timeline-clip-inner {
    padding-left: 0.3rem;
    padding-right: 0.3rem;
    gap: 0.2rem;
  }

  .studio-timeline-clip-title {
    font-size: 8px;
    line-height: 1;
  }

  .studio-footer-inner {
    flex-direction: row;
    padding-top: 0.375rem;
    padding-bottom: 0.375rem;
    gap: 0.5rem;
  }

  .studio-footer-copy {
    white-space: nowrap;
    font-size: 10px;
  }
}

@media (max-width: 639px) {
  .studio-monitor-timecode {
    display: none;
  }
}

@media (max-width: 1023px) and (orientation: portrait) and (min-height: 620px),
  (max-width: 639px) and (min-height: 620px) {
  .studio-shell {
    height: 100dvh;
    overflow: hidden;
  }

  .studio-header {
    position: relative;
    transform: none !important;
  }

  .studio-main {
    min-height: 0;
    padding-top: 0.375rem;
    padding-bottom: 0.375rem;
  }

  .studio-workspace {
    flex: 1 1 0%;
    min-height: 0;
    grid-template-rows: auto minmax(0, 1fr);
    gap: 0.375rem;
    align-items: stretch;
  }

  .studio-monitor-stage {
    max-height: 32dvh;
  }

  .studio-bin-slot {
    position: relative;
    min-height: 0;
  }

  .studio-bin {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
  }

  .studio-bin-list {
    flex: 1 1 0%;
    min-height: 0;
    max-height: none;
    overflow-y: auto;
    overflow-x: hidden;
  }
}

/* Hide scrollbars cleanly where horizontal scrolling should not add height */
.scrollbar-none {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.scrollbar-none::-webkit-scrollbar {
  display: none;
}

/* Minimal studio scrollbar */
.studio-scroll::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.studio-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.studio-scroll::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.14);
  border-radius: 9999px;
}

.studio-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.28);
}
```

---

## `src/main.tsx`

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

---

## `src/types/portfolio.ts`

```ts
export type TrackCategory =
  | 'production'
  | 'short-form'
  | 'video-journalist'
  | 'motion-2d';

export type PortfolioCategory = 'all' | TrackCategory;

export type VideoAspect = '16:9' | '9:16';

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  role: string;
  year: string;
  category: TrackCategory;
  aspect: VideoAspect;
  youtubeId: string;
  /** Optional local static image path under /thumbnails/... */
  localThumbnail?: string;
  /** Optional highlight start offset within the YouTube video (seconds) for timeline preview */
  previewStartSec?: number;
  /** Preview segment duration on the NLE timeline (seconds) */
  previewDuration: number;
  /** Real video runtime label for metadata */
  runtimeLabel: string;
  description: string;
  /** Optional channel/playlist archive link for additional works */
  moreUrl?: string;
  moreLabel?: string;
}

export interface TimelineClip extends PortfolioItem {
  trackCode: string;
  trackLabel: string;
  startSec: number;
  endSec: number;
}

export interface TrackMeta {
  id: TrackCategory;
  code: string;
  label: string;
  description: string;
  moreUrl?: string;
  moreLabel?: string;
}
```

---

## `src/utils/youtube.ts`

```ts
import type { VideoAspect } from '../types/portfolio';

/** Extracts an 11-character YouTube video ID from a URL or raw ID string. */
export function extractYoutubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const patterns = [
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*?[&?]v=|[?&]v=)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return trimmed;
}

export function isYoutubeShortsUrl(input: string): boolean {
  return /youtube\.com\/shorts\//i.test(input);
}

export function getYoutubePreviewEmbedUrl(
  youtubeId: string,
  startSec?: number,
): string {
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    controls: '0',
    fs: '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    cc_load_policy: '0',
    iv_load_policy: '3',
    enablejsapi: '1',
  });

  if (typeof startSec === 'number' && startSec > 0) {
    params.set('start', String(Math.floor(startSec)));
  }

  if (
    typeof window !== 'undefined' &&
    /^https?:\/\//.test(window.location.origin)
  ) {
    params.set('origin', window.location.origin);
  }

  return `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
}

export function getYoutubeModalEmbedUrl(
  youtubeId: string,
  aspect: VideoAspect,
): string {
  const params = new URLSearchParams({
    autoplay: '1',
    controls: '0',
    fs: '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    cc_load_policy: '0',
    iv_load_policy: '3',
    enablejsapi: '1',
  });

  if (aspect === '9:16') {
    params.set('loop', '1');
    params.set('playlist', youtubeId);
  }

  if (
    typeof window !== 'undefined' &&
    /^https?:\/\//.test(window.location.origin)
  ) {
    params.set('origin', window.location.origin);
  }

  return `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
}

export function sendYoutubeCommand(
  iframe: HTMLIFrameElement | null,
  func: string,
  args: unknown[] = [],
): void {
  const win = iframe?.contentWindow;
  if (!win) return;
  win.postMessage(
    JSON.stringify({
      event: 'command',
      func,
      args,
    }),
    '*',
  );
}

/** Force-disables YouTube captions even if the viewer's YouTube preference enables them. */
export function disableYoutubeCaptions(iframe: HTMLIFrameElement | null): void {
  sendYoutubeCommand(iframe, 'unloadModule', ['captions']);
  sendYoutubeCommand(iframe, 'unloadModule', ['cc']);
  sendYoutubeCommand(iframe, 'setOption', ['captions', 'track', {}]);
  sendYoutubeCommand(iframe, 'setOption', ['cc', 'track', {}]);
}

export interface YoutubeMessagePayload {
  event?: string;
  info?:
    | {
        playerState?: number;
        currentTime?: number;
        duration?: number;
        muted?: boolean;
      }
    | number;
}

export function isYoutubeOrigin(origin: string): boolean {
  return (
    origin === 'https://www.youtube.com' ||
    origin === 'https://www.youtube-nocookie.com'
  );
}

export function parseYoutubeMessage(
  rawData: unknown,
): YoutubeMessagePayload | null {
  try {
    const parsed =
      typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    if (parsed && typeof parsed === 'object') {
      return parsed as YoutubeMessagePayload;
    }
    return null;
  } catch {
    return null;
  }
}

/** Subscribes to YouTube IFrame API events and immediately disables captions. */
export function initYoutubePlayerBridge(
  iframe: HTMLIFrameElement | null,
  widgetId = 1,
): void {
  const win = iframe?.contentWindow;
  if (!win) return;
  win.postMessage(
    JSON.stringify({ event: 'listening', id: widgetId, channel: 'widget' }),
    '*',
  );
  sendYoutubeCommand(iframe, 'addEventListener', ['onReady']);
  sendYoutubeCommand(iframe, 'addEventListener', ['onStateChange']);
  disableYoutubeCaptions(iframe);
}

export function getYoutubeWatchUrl(
  youtubeId: string,
  aspect: VideoAspect,
): string {
  if (aspect === '9:16') {
    return `https://www.youtube.com/shorts/${encodeURIComponent(youtubeId)}`;
  }
  return `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`;
}

export function getThumbnailCandidates(
  youtubeId: string,
  localThumbnail?: string,
): string[] {
  const candidates: string[] = [];

  if (localThumbnail?.trim()) {
    candidates.push(localThumbnail.trim());
  }

  if (youtubeId?.trim()) {
    const id = extractYoutubeId(youtubeId);
    candidates.push(
      `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${id}/sddefault.jpg`,
      `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    );
  }

  return candidates;
}

/** Formats seconds into 24fps SMPTE timecode: HH:MM:SS:FF */
export function formatSMPTE(seconds: number, fps = 24): string {
  const safe = Math.max(0, seconds);
  const totalFrames = Math.floor(safe * fps);
  const frames = totalFrames % fps;
  const totalSeconds = Math.floor(totalFrames / fps);
  const secs = totalSeconds % 60;
  const mins = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

/** Formats seconds into compact MM:SS label for ruler & skimmer */
export function formatShortTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
```

---

## `src/vite-env.d.ts`

```ts
/// <reference types="vite/client" />
```

