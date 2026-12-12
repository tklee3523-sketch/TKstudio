# TK Studio Design System (`DARK STUDIO // NLE`)

TK Studio 포트폴리오 웹앱에서 확정된 **모노크롬 다크 스튜디오 & 방송용 NLE(Non-Linear Editor) 디자인 시스템** 명세입니다.  
다른 영상·크리에이티브·미디어 툴링 웹 프로젝트에서도 동일한 시각 언어와 인터랙션 패턴을 재사용할 수 있도록 토큰, 레이아웃, 컴포넌트, 모션, 미디어 임베드 규격을 정리했습니다.

* **실제 구동 예시 동영상:** [`docs/media/tk-portfolio-demo.mp4`](./media/tk-portfolio-demo.mp4) (1280×800, 30fps, H.264 — 자동 주행, 스키머 팝오버, 솔로 트랙 전환, `All` 복귀, 사운드 모달, 로컬 관리자 모드 수록)

---

## 1. 디자인 원칙 (Design Principles)

1. **Work-First Hierarchy (작업물 최우선):** 랜딩 즉시 프로그램 모니터와 타임라인이 시선을 점유하며, 장식적 히어로 배너나 과도한 텍스트를 배제합니다.
2. **Broadcast Monochrome + Single Tally Accent:** 어두운 스튜디오 콘솔 톤(`#09090B`~`#18181B`)을 바탕으로, 활성 재생·녹화·포커스 상태에만 단일 탈리(Tally) 레드(`#E5484D`)를 사용합니다.
3. **NLE Spatial Consistency (공간 고정성):** 필터(솔로 트랙) 전환 시에도 마스터 타임라인의 트랙과 클립 위치를 유지해 사용자의 공간 기억을 깨지 않습니다.
4. **Fluid Cross-Device Ergonomics:** 데스크톱은 포인터 호버·키보드 단축키(`J`/`K`/`L`/`Space`), 모바일은 터치 스크러빙(`touch-none`)·가로형 도킹 레이아웃에 최적화합니다.

---

## 2. 디자인 토큰 (Design Tokens)

### 2.1 컬러 시스템 (Color Palette)

| 역할 | 토큰 / 값 | 사용처 |
|---|---|---|
| **Canvas Background** | `--color-studio-bg` / `#09090B` | 페이지 기본 배경, 타임코드 웰(Well), 입력 필드 배경 |
| **Sub-Surface (Panel Inset)** | `#0A0A0D` / `#0D0D10` / `#0E0E11` | 타임라인 레인, 트랙 헤더 컬럼, 룰러, 모달 푸터 |
| **Primary Surface (Card)** | `--color-studio-surface` / `#111113` | 모니터 카드, 타임라인 패널, Selected Works 빈, 모달 본체 |
| **Elevated Control** | `--color-studio-elevated` / `#18181B` | 트랜스포트 버튼, 비활성 클립(`#16161A`), 활성 클립(`#1F1F24`) |
| **Single Tally Accent** | `--color-studio-accent` / `#E5484D` | 플레이헤드, 라이브 탈리 도트, 클립 진행률 바, 활성 좌측 인디케이터, 관리자 모드 경고/삭제 확인 |
| **Primary Action Fill** | `zinc-100` (`#F4F4F5`) + `zinc-950` 텍스트 | 활성 탭 필(Pill), 재생 버튼, 주요 CTA (`Add Project`, `Copy JSON`) |
| **Text Hierarchy** | `white` / `zinc-100` / `zinc-300` / `zinc-400` / `zinc-500` | 제목 → 본문/라벨 → 메타데이터 → 보조 힌트 |
| **Hairline Borders** | `white/8`, `white/10`, `white/12`, `white/15`, `white/25` | 패널 외곽(`white/10`), 구분선(`white/6`~`white/10`), 호버/포커스(`white/25`~`white/40`) |

### 2.2 타이포그래피 (Typography)

| 역할 | 패밀리 | Tailwind 토큰 | 주요 스타일 규격 |
|---|---|---|---|
| **Display / Headings** | `Outfit`, `Inter`, sans-serif | `font-display` | `text-base sm:text-lg font-semibold tracking-tight` (모니터 제목), `text-sm font-bold` (브랜드 로고) |
| **Body / UI** | `Inter`, system-ui, sans-serif | `font-sans` | `text-xs sm:text-sm` (설명·본문), `text-[11px] font-medium` (클립·트랙 라벨) |
| **Technical / Timecode** | `JetBrains Mono`, monospace | `font-mono` | `text-[10px] uppercase tracking-wider` (상태 배지·메타), `text-xs tabular-nums` (24FPS SMPTE 타임코드 `HH:MM:SS:FF`) |

> **숫자 정렬 규칙:** 타임코드, 룰러 눈금, 클립 카운터 등 값이 실시간 변하는 모든 수치에는 반드시 `tabular-nums`를 적용해 레이아웃 흔들림을 방지합니다.

### 2.3 간격 · 라운드 · 스크롤바 (Spacing, Radius & Scrollbar)

* **컨테이너 최대 폭:** `max-w-[1600px]`, 좌우 패딩 `px-3 sm:px-5`
* **패널 모서리 반경:** 메인 카드·모달 `rounded-xl` (`12px`), 내부 버튼·배지·클립 `rounded-md` (`6px`), 초소형 칩 `rounded` (`4px`)
* **트랙 높이:** 룰러 `h-7` (`28px`), 각 트랙 레인 및 좌측 트랙 헤더 `h-14` (`56px`)
* **커스텀 스크롤바 (`.studio-scroll`):** `6px` 폭, 투명 트랙, `rgba(255,255,255,0.14)` 썸 (`hover: 0.28`)

### 2.4 재사용 CSS 베이스 (`Tailwind CSS v4 @theme`)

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
```

---

## 3. 반응형 레이아웃 아키텍처 (`.studio-workspace`)

| 뷰포트 조건 | 그리드 구조 | `Selected Works` 배치 | 헤더 네비게이션 |
|---|---|---|---|
| **모바일 세로 / 좁은 화면** (`< 1024px`, 세로) | `1fr` (단일 컬럼) | 타임라인 하단 스택 (`max-height: none`) | 2×2 트랙 그리드 + `Show All Tracks` 복귀 버튼 |
| **모바일 가로 / 태블릿 가로** (`>= 640px` & landscape) | `minmax(0, 1fr) 310px` | 우측 `sticky` 도킹 빈 (`top: 5.25rem`, 내부 스크롤) | `md` 이상 단일 가로 필 바 |
| **데스크톱** (`>= 1024px`) | `minmax(0, 1fr) 310px` | 우측 `sticky` 도킹 빈 | 단일 가로 필 바 (`All` + `V1`~`V4`) |
| **와이드 데스크톱** (`>= 1280px`) | `minmax(0, 1fr) 360px` | 우측 `sticky` 도킹 빈 (`gap: 1.5rem`) | 단일 가로 필 바 |

---

## 4. 핵심 컴포넌트 패턴 (Component Patterns)

### 4.1 Auto-Hide Header (`Header.tsx`)
* `useScrollDirection({ threshold: 10, topOffset: 56 })` 기반 스크롤 방향 감지.
* 아래 스크롤 시 `-100%`로 숨기고, 위로 스크롤하거나 최상단 복귀 시 `0%`로 즉시 노출.
* 활성 탭은 `motion.span`의 `layoutId="desktop-category-pill"` 스프링 애니메이션으로 이동.
* 이미 활성화된 트랙 탭 재클릭 시 `All`로 토글 복귀.

### 4.2 Program Monitor (`ProgramMonitor.tsx`)
* **상단 상태 바:** 라이브 탈리 도트(`isPlaying` 시 `animate-pulse bg-[#E5484D]`, 정지 시 `bg-zinc-600`) + 트랙 코드/비율 배지 + `MUTED PREVIEW` 표시 + `Watch with Sound` 모달 트리거.
* **뷰포트 프레이밍:**
  * `16:9`: 전체 폭 16:9 스테이지.
  * `9:16` (Shorts): 16:9 스테이지 중앙에 `aspect-[9/16]` 세로 프레임 배치 + 배경에 `opacity-20 blur-2xl` 앰비언트 썸네일.
* **커스텀 중앙 컨트롤 오버레이:**
  * 전면 딤드를 두지 않고 불투명 중앙 버튼(`h-16 w-16`, `bg-[#0C0C0F]`)과 좌우 `이전`/`다음` 버튼(`h-10 w-10`)만으로 YouTube 네이티브 중앙 아이콘을 차폐.
  * 평소 재생 중에는 숨겨져 있으며, 호버·터치·키보드 포커스(`:focus-visible`, `Tab`, `←`/`→`)·일시정지 시 노출(`2.5초` 유휴 자동 숨김, 일시정지·컨트롤 호버·키보드 포커스 중 유지).
  * 일시정지에서 재개 시 네이티브 페이드아웃을 덮기 위해 `1.2초`(`RESUME_COVER_HOLD_MS`) 유지 후 자동 숨김.
* **하단 정보 & 트랜스포트 데크:** 역할·클라이언트·연도·런타임 메타 + 제목/설명 + 24FPS SMPTE 타임코드 + 오버레이와 실시간 동기화되는 `이전(J)` / `재생·정지(Space, K)` / `다음(L)` 버튼.

### 4.3 Multi-Track NLE Timeline (`Timeline.tsx`)
* **좌측 트랙 컬럼 (`84px` / `sm:128px`) + 우측 인터랙티브 레인 (`1fr`).**
* **인라인 클립 블록:** 좌측 선명한 썸네일 프레임(`w-14 sm:w-16`) + 배경 저채도 썸네일 + 그라데이션 스크림 + 제목·비율 배지 + 활성 시 좌측 `w-0.5 bg-[#E5484D]` 바 및 진행률 틴트(`bg-[#E5484D]/18`).
* **독립 스키머 바 & 팝오버:** 호버 시 재생을 멈추지 않고 흰색 세로 스키머 바 + 시간 배지가 커서를 추적하며, 해당 `timeSec` 위치의 클립 썸네일 팝오버를 뷰포트 경계에 맞춰 자동 클램핑 표시.
* **솔로 트랙 상태 규칙:**
  * 선택된 트랙만 활성화, 나머지 트랙은 `opacity-25 grayscale`로 원래 위치 유지.
  * 비활성 클립 호버 시 `Switch` 배지 안내, 클릭 시 해당 트랙으로 즉시 솔로 전환·재생.
  * 현재 재생 중인 트랙을 솔로 선택하거나 `All`로 복귀할 때는 `currentTime`을 유지.
  * 정지 상태에서 타임라인/클립/셔틀 이동 시 즉시 `isPlaying = true`로 재생 시작.

### 4.4 Selected Works Side Bin (`SelectedWorksPanel.tsx`)
* `LayoutGroup` + `AnimatePresence mode="popLayout"`으로 필터 전환 시 리스트 아이템 레이아웃 애니메이션.
* 활성 항목은 좌측 `layoutId="active-bin-bar"` (`#E5484D`) 인디케이터 + `bg-white/[0.06]` 하이라이트.
* 관리자 모드 시 수정(`Pencil`) 및 **2-step 삭제 가드**(`Trash2` → 2.5초간 붉은 `Del?` 확인 버튼) 제공.

### 4.5 In-Page Video Modal (`VideoModal.tsx`) & Local Admin Modal (`AdminModal.tsx`)
* **VideoModal:** `16:9` (`max-w-[min(56rem,calc(74dvh*16/9))]`) 및 `9:16` (`max-w-[min(420px,calc(74dvh*9/16))]`) 비율별 최대 크기 제한, `ESC`·배경 클릭 닫기, 닫기 시 모달 진입 전 타임라인 재생 상태(`wasPlayingBeforeModalRef`) 복원.
  * `ProgramMonitor`와 동일한 커스텀 중앙 컨트롤 오버레이(전면 딤드 없음) + 하단 재생바 오버레이(시크바 드래그/클릭 탐색, `MM:SS / MM:SS`, 재생/정지, 음소거) 제공.
  * 단축키: `Space`/`K` 재생·정지, `←`/`→` ±5초 탐색, `M` 음소거, `J`/`L` 이전·다음 클립.
* **AdminModal:** `localStorage` 영속화, Shorts URL 자동 감지(`9:16`·`short-form` 자동 설정), 실시간 YouTube URL/ID 검증, JSON 복사 및 `.json` 다운로드.

---

## 5. YouTube Embed 제어 및 이전/다음 규격 (`src/utils/youtube.ts`, `src/App.tsx`)

1. **상·하단 네이티브 크롬 차단 & 커스텀 중앙 차폐:**
   * URL 파라미터: `controls=0`, `fs=0`, `rel=0`, `modestbranding=1`, `playsinline=1`, `iv_load_policy=3`, `enablejsapi=1`, `origin`.
   * iframe 수직 오버스캔 클리핑: `pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0` + 부모 `overflow-hidden`.
   * `pointer-events-none`으로 네이티브 호버·클릭 크롬 노출을 차단하고, 불투명 커스텀 중앙 버튼이 일시정지 시 네이티브 아이콘을 차폐.
2. **지연 `iframe` 노출 (`IFRAME_REVEAL_DELAY_MS = 650ms`):**
   * 초기 로드 및 클립 전환 시 `iframe`을 `opacity-0`으로 유지해 로컬 WebP 썸네일을 먼저 표시.
   * YouTube `playerState === 1`(실제 재생 시작) 수신 후 `650ms` 뒤 `iframe`을 `opacity-100`(`duration-300`)으로 페이드인해, 초기 오버레이 없이도 네이티브 로딩·페이드 UI를 깨끗하게 가림.
   * 브라우저가 유음 자동재생을 차단한 모달 상태에서 재생 버튼 클릭 시 사용자 제스처로 `playVideo` 재시도.
3. **양방향 재생 상태 동기화 & 핸드셰이크 재시도:**
   * `onLoad` 시 `listening` 핸드셰이크를 `250ms` 간격으로 최대 20회 재시도해 브리지 누락 방지.
   * `postMessage`로 `playerState` (`1`: 재생, `2`: 일시정지, `0`: 종료 시 프리뷰 `seekTo(0) + playVideo` 루프)와 `infoDelivery`(`currentTime`, `duration`, `muted`)를 수신해 앱 타임라인·오버레이·트랜스포트 데크를 동기화.
   * 외부 명령 직후 `350ms` 에코 가드(`EXTERNAL_SYNC_GUARD_MS` / `COMMAND_SYNC_GUARD_MS`)로 피드백 루프 방지.
4. **스마트 이전/다음 규칙 (`viewedClipIds` 기반):**
   * **이전 (`Prev` / `J`):** 현재 재생 위치가 임계값(`min(3초, 클립 길이 / 2)`) 이상이면 현재 클립 `0:00`으로 재시작. 임계값 미만이면 이전 클립으로 이동하며, 첫 클립에서는 비활성화되지만 마지막 클립을 이미 조회한 경우 활성화되어 마지막 클립으로 이동.
   * **다음 (`Next` / `L`):** 활성 클립이 2개 이상이면 항상 활성화되며 다음 클립으로 이동하고, 마지막 클립에서는 첫 클립으로 순환.
5. **자막 기본 비활성화:**
   * `cc_load_policy=0`과 함께 `onLoad`, `onReady`, `initialDelivery`, `state === 1 | 3` 및 `500ms`/`1500ms` 시점에 `unloadModule('captions' | 'cc')`와 `setOption(..., 'track', {})` 전송.

---

## 6. 모션 & 인터랙션 규격 (Motion Spec)

* **표준 Easing:** `[0.22, 1, 0.36, 1]` (부드러운 스튜디오 감속 커브)
* **스프링 (인디케이터·탭 필):** `{ type: 'spring', stiffness: 460, damping: 36 }`
* **오버레이 / 모달 진입·퇴장:** 배경 페이드 `0.18s`, 패널 스케일(`0.96 → 1`, `y: 10 → 0`) `0.22s`
* **헤더 숨김/표시:** `0.24s`
* **클립 전환 디바운스:** 타임라인 빠른 클릭·스크러빙 시 iframe 과도 마운트 방지를 위해 `150ms` 디바운스 적용
* **모바일 터치 규칙:** 타임라인 레인에 `touch-none` + `pointercancel` 핸들링, 터치 스크럽 중에는 팝오버 대신 타임라인 헤더 바에 실시간 타임코드·제목 배지 표시

---

## 7. 썸네일 파이프라인 (Thumbnail Pipeline)

1. **로컬 정적 WebP 우선:** `public/thumbnails/*.webp` (`cwebp -q 82` 권장, 16:9는 1280×720 기준 20~150KB).
2. **자동 폴백 체인 (`ThumbnailImage.tsx`):** `localThumbnail` → `maxresdefault.jpg` → `sddefault.jpg` → `hqdefault.jpg` → 로드 실패 시 스튜디오 다크 플레이스홀더.

---

## 8. 다른 프로젝트 재사용 체크리스트

- [ ] `index.html`에 `Inter`, `Outfit`, `JetBrains Mono` Google Fonts 및 `bg-[#09090B] text-zinc-100` 베이스 적용
- [ ] `src/index.css`에 `@theme` 컬러/폰트 토큰, `.studio-workspace`, `.studio-scroll` 복사
- [ ] 단일 포인트 컬러(`#E5484D`) 원칙 유지 (상태 표시 외 장식적 남용 금지)
- [ ] 수치·타임코드 UI에 `font-mono tabular-nums` 적용
- [ ] 썸네일은 `public/thumbnails/` 로컬 WebP 우선 + 폴백 컴포넌트 적용
