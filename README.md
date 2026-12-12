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
npm run dev       # 로컬 개발 서버 (127.0.0.1:5174, Tailscale `.ts.net` 호스트 허용)
npm run typecheck # TypeScript 타입 검사
npm run build     # SPA 정적 번들 생성 (dist/)
npm run preview   # 빌드 결과 로컬 미리보기 (127.0.0.1:5174)
```

## 배포 참고
특정 호스팅 벤더 설정 파일은 포함하지 않으며, 배포 환경에 맞춰 `npm run build` 산출물(`dist/`)을 정적 SPA로 서빙하면 됩니다. 실제 도메인 배포 시 `index.html`의 `og:image`와 `twitter:image`를 절대 URL(`https://<도메인>/og-image.png`)로 지정하면 외부 메신저·SNS 크롤러 호환성을 더욱 높일 수 있습니다.

## 디자인 시스템 문서
공통 재사용을 위한 브랜드 에셋·컬러·타이포그래피·반응형 레이아웃·NLE 컴포넌트·YouTube 제어·웹접근성 및 훅 아키텍처 규격은 [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)에 정리되어 있습니다.
