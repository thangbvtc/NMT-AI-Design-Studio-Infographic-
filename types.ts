
export enum AppStep {
  INPUT_CONTENT = 'INPUT_CONTENT',
  REVIEW_STRUCTURE = 'REVIEW_STRUCTURE',
  SELECT_STYLE = 'SELECT_STYLE',
  VIEW_SPEC = 'VIEW_SPEC',
}

export enum InfographicFormat {
  VERTICAL = 'Vertical 1080x1920 (Micro-infographics)',
  SQUARE = 'Square 1080x1080',
  HORIZONTAL = 'Horizontal 1920x1080 (Presentation)',
  A4 = 'A4 Portrait (Document)',
}

export enum InfographicStyle {
  STATISTICAL = 'Statistical',
  INFORMATIONAL = 'Informational',
  TIMELINE = 'Timeline',
  PROCESS = 'Process',
  COMPARISON = 'Comparison',
  HIERARCHICAL = 'Hierarchical',
  GEOGRAPHIC = 'Geographic',
  LIST = 'List',
  MINIMALIST = 'Minimalist',
  MICRO = 'Micro-infographics',
  INTERACTIVE = 'Interactive-ready',
  AI_ASSISTED = 'AI-assisted layout',
  CUSTOM_UPLOAD = 'Custom Upload',
}

export interface ContentSection {
  heading: string;
  points: string[];
}

export interface AnalyzedContent {
  title: string;
  summary: string;
  sections: ContentSection[];
  disclaimer: string;
  complianceWarning?: string;
}

export interface ContactInfo {
  name: string;
  phone: string;
  email: string;
  unit: string;
}

export interface FooterConfig {
  showDisclaimer: boolean;
  showContact: boolean;
  contactInfo?: ContactInfo;
}

export interface DesignSpec {
  overview: {
    title: string;
    styleName: string;
    formatName: string;
    communicationGoal: string;
  };
  layoutStrategy: {
    header: string;
    bodyStructure: string;
    keyHighlights: string;
  };
  visualElements: string[];
  brandGuidelines: {
    colorUsage: string;
    typography: string;
    logoPlacement: string;
  };
  contentBreakdown: {
    sectionName: string;
    visualInstruction: string;
  }[];
  footerConfig?: FooterConfig;
}
