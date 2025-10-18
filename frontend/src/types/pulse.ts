export type PulseItem =
  | {
      type: 'insight';
      id: string;
      title: string;
      impact: 'high' | 'medium' | 'low';
      tags: string[];
      bullets: string[];
      source: 'calls' | 'email' | 'docs' | 'coach';
      ts: string;
    }
  | {
      type: 'metric';
      id: string;
      label: string;
      value: number;
      unit: '%' | 'hrs' | '';
      delta: number;
      ts: string;
      series: number[];
    }
  | {
      type: 'trend';
      id: string;
      label: string;
      series: number[];
      window: '7d' | '30d';
      takeaway: string;
      ts: string;
    }
  | {
      type: 'changelog';
      id: string;
      title: string;
      items: string[];
      ts: string;
    }
  | {
      type: 'theme_suggestion';
      id: string;
      name: string;
      tags: string[];
      rationale: string;
      ts: string;
    }
  | {
      type: 'snippet';
      id: string;
      excerpt: string;
      highlight: 'bluf' | 'boundary' | 'tradeoff' | 'empathy' | 'data';
      link: string;
      ts: string;
    };

export interface PulseFilters {
  type: 'all' | PulseItem['type'];
  source: 'all' | 'calls' | 'email' | 'docs' | 'coach';
  impact: 'all' | 'high' | 'medium' | 'low';
}

export interface PulseSavedView {
  id: string;
  label: string;
  filters?: Partial<PulseFilters>;
  dateRange?: '7d' | '30d' | 'today';
}
