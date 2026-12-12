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
