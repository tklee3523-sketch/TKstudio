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
    previewDuration: 8,
    runtimeLabel: '16:9',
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
    previewDuration: 8,
    runtimeLabel: '9:16',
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
    previewDuration: 8,
    runtimeLabel: '16:9',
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
    previewDuration: 8,
    runtimeLabel: '16:9',
    description:
      '현업에서 제작하고 있는 2D 모션 그래픽 기반 교육영상 포트폴리오.',
  },
];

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
    const duration = Math.max(2, Number(item.previewDuration) || 8);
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
