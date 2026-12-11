# TK Studio — Video & Motion Portfolio

영상·모션 제작자를 위한 방송용 NLE 타임라인 컨셉의 포트폴리오 웹앱입니다.

## 기술 스택
- **Frontend & Language:** React 19, TypeScript (~5.8), Vite 6 (SPA)
- **Styling & Animation:** Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`), Lucide React
- **Typography:** Google Fonts (`Inter`, `Outfit`, `JetBrains Mono`)

## 주요 기능
- **프로그램 모니터 (YouTube Embed):**
  - 무음 자동 재생 프리뷰 및 `16:9` / `9:16` 비율별 프레이밍 지원
  - 수직 오버스캔 클리핑(`controls=0`, `fs=0`, `iv_load_policy=3`)으로 상·하단 네이티브 UI를 가리고 중앙 네이티브 컨트롤만 유지
  - YouTube IFrame API(`playerState`)로 화면 터치/클릭 재생·일시정지 상태와 NLE 타임라인을 양방향 동기화
  - 모든 플레이어에서 자막 기본 비활성(`cc_load_policy=0` + `unloadModule`/`setOption` 강제 적용)
  - 24FPS SMPTE 타임코드 및 하단 NLE 트랜스포트(`이전` / `재생·일시정지` / `다음`) 제공
- **4트랙 NLE 타임라인 (`V1`~`V4`):**
  - `V1 Production` · `V2 Short Form` · `V3 Video Journalist` · `V4 Motion & 2D`
  - 각 클립 블록에 인라인 썸네일 상시 표시, 마우스 호버 시 재생을 멈추지 않는 독립 스키머 바 및 스키머 위치 연동 썸네일 팝오버 제공
  - 클릭 즉시 이동 및 드래그 스크러빙(모바일 `touch-none` 터치 스크럽 및 헤더 스크럽 타임코드 표시), 정지 상태에서 항목 이동 시 즉시 재생
- **솔로 트랙 & 헤더 양방향 동기화:**
  - 타임라인 좌측 트랙 헤더와 상단 카테고리 탭이 양방향 동기화
  - 특정 트랙 솔로 선택 시 나머지 트랙은 비활성 상태로 마스터 타임라인 위치를 유지하며, 선택 트랙 재클릭 시 `All`로 복귀
  - 현재 재생 중인 트랙을 솔로 선택하거나 `All`로 복귀할 때 처음부터 다시 시작하지 않고 현재 재생 위치를 그대로 유지
  - 솔로 상태에서 비활성화된 다른 트랙의 클립을 클릭하면 해당 트랙으로 즉시 전환·재생
- **반응형 스튜디오 워크스페이스:**
  - 스크롤 방향에 따른 상단 헤더 자동 숨김/표시 (PC 가로 탭 / 모바일 2×2 네비게이션)
  - 와이드 데스크톱(`>= 1024px`) 및 모바일 가로형에서는 `Selected Works`가 우측 고정 사이드 빈(Bin) 패널로 도킹, 모바일 세로형·좁은 화면에서는 하단 리스트로 자동 전환
- **인페이지 사운드 모달 (`VideoModal`):**
  - `Watch with Sound` 버튼 또는 타임라인 클립 더블클릭으로 `16:9` 일반 영상 및 `9:16` Shorts 사운드 재생
  - 상·하단 네이티브 크롬 차단 및 자막 기본 비활성 유지, `ESC`·배경 클릭 닫기 및 모달 종료 시 타임라인 재생 상태 자동 복귀
- **썸네일 최적화 & 폴백:**
  - `public/thumbnails/` 로컬 WebP 이미지 우선 로드 → YouTube 썸네일(`maxresdefault` → `sddefault` → `hqdefault`) 순차 폴백 → 로드 실패 시 스튜디오 플레이스홀더 표시
- **로컬 관리자 모드:**
  - 푸터 `Admin` 버튼 또는 `Ctrl/Cmd + Shift + A`로 진입
  - `localStorage` 기반 프로젝트 추가·수정·삭제(2-step 삭제 가드), YouTube URL/ID 실시간 검증, JSON 코드 복사·다운로드 및 기본값 초기화 지원

## 키보드 단축키
| 단축키 | 동작 |
|---|---|
| `Space` / `K` | 타임라인 재생 / 일시정지 |
| `J` / `L` | 이전 클립 / 다음 클립 이동 |
| `Ctrl/Cmd + Shift + A` | 로컬 관리자 모드 토글 |
| `ESC` | 열린 모달 닫기 |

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
