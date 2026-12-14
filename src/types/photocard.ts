export type TemplateId =
  | 'ct_breaking'
  | 'sports_score'
  | 'tc_cricket'
  | 'tc_sports'
  | 'tf_sports'
  | 'tx_breaking_red'
  | 'tx_cricket'
  | 'tx_football'
  | 'city_sky'
  | 'framed_night_street'
  | 'river_city_blue';

export type AspectRatio = '4:5' | '1:1' | '16:9';

export type TemplateCategory = 'all' | 'breaking' | 'sports' | 'photo';

export interface ColorPreset {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
}

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  category: Exclude<TemplateCategory, 'all'>;
  hasPhoto: boolean;
  hasScoreboard?: boolean;
  defaultPhoto?: string;
  defaultPrimary: string;
  defaultSecondary: string;
  defaultAccent: string;
  defaultCategoryLabel: string;
  defaultHeadline: string;
  defaultHighlight: string;
  defaultDate: string;
  defaultTime: string;
  defaultCta: string;
  defaultSource: string;
}

export interface PhotocardState {
  templateId: TemplateId;
  aspectRatio: AspectRatio;
  brandName: string;
  categoryLabel: string;
  headline: string;
  highlightText: string;
  dateText: string;
  timeText: string;
  ctaText: string;
  sourceText: string;
  teamA: string;
  teamB: string;
  scoreText: string;
  fbHandle: string;
  ytHandle: string;
  showLogo: boolean;
  logoUrl: string;
  photoUrl: string;
  photoScale: number;
  photoOffsetY: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}
