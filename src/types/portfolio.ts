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
