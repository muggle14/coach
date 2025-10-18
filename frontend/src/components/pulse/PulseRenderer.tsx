import type { PulseItem } from "@/types/pulse";
import { InsightCard } from "./InsightCard";
import { MetricTile } from "./MetricTile";
import { TrendMini } from "./TrendMini";
import { ChangelogCard } from "./ChangelogCard";
import { ThemeSuggestionCard } from "./ThemeSuggestionCard";
import { ConversationSnippetCard } from "./ConversationSnippetCard";

interface PulseRendererProps {
  item: PulseItem;
  onSave?: () => void;
  onShare?: () => void;
  onUseAsTheme?: () => void;
  onPractice?: () => void;
  onHide?: () => void;
  onMute?: () => void;
}

export const PulseRenderer = ({
  item,
  onSave,
  onShare,
  onUseAsTheme,
  onPractice,
  onHide,
  onMute,
}: PulseRendererProps) => {
  switch (item.type) {
    case 'insight':
      return (
        <InsightCard
          title={item.title}
          tags={item.tags}
          bullets={item.bullets}
          impact={item.impact}
          onSave={onSave}
          onShare={onShare}
          onUseAsTheme={onUseAsTheme}
          onHide={onHide}
          onMute={onMute}
        />
      );

    case 'metric':
      return (
        <MetricTile
          title={item.label}
          value={item.value}
          delta={item.delta}
          caption={`Last 7 days • ${item.unit ? item.unit : 'mins'}`}
          sparklineData={item.series}
          onSave={onSave}
          onShare={onShare}
          onUseAsTheme={onUseAsTheme}
          onHide={onHide}
          onMute={onMute}
        />
      );

    case 'trend':
      return (
        <TrendMini
          title={item.label}
          data={item.series}
          interpretation={item.takeaway}
          tags={[item.window]}
          onSave={onSave}
          onShare={onShare}
          onUseAsTheme={onUseAsTheme}
          onHide={onHide}
          onMute={onMute}
        />
      );

    case 'changelog':
      return (
        <ChangelogCard
          title={item.title}
          timeframe="Last 72h"
          changes={item.items.map((desc) => ({
            category: desc.toLowerCase().includes('model')
              ? 'model'
              : desc.toLowerCase().includes('prompt')
              ? 'prompts'
              : desc.toLowerCase().includes('data')
              ? 'data'
              : 'other',
            description: desc,
          }))}
          onSave={onSave}
          onShare={onShare}
          onUseAsTheme={onUseAsTheme}
          onHide={onHide}
          onMute={onMute}
        />
      );

    case 'theme_suggestion':
      return (
        <ThemeSuggestionCard
          title={item.name}
          tags={item.tags}
          description={item.rationale}
          confidence={85}
          onSave={onSave}
          onShare={onShare}
          onUseAsTheme={onUseAsTheme}
          onHide={onHide}
          onMute={onMute}
        />
      );

    case 'snippet':
      const sourceMap = {
        bluf: 'call' as const,
        boundary: 'call' as const,
        tradeoff: 'email' as const,
        empathy: 'call' as const,
        data: 'email' as const,
      };

      const patternMap = {
        bluf: 'BLUF Pattern',
        boundary: 'Boundary Setting',
        tradeoff: 'Trade-off Framing',
        empathy: 'Empathy Language',
        data: 'Data-led Approach',
      };

      return (
        <ConversationSnippetCard
          title={`Strong ${item.highlight} example`}
          excerpt={item.excerpt}
          highlightedPattern={patternMap[item.highlight]}
          source={sourceMap[item.highlight]}
          timestamp="Yesterday"
          tags={[item.highlight]}
          onPractice={onPractice}
          onSave={onSave}
          onShare={onShare}
          onUseAsTheme={onUseAsTheme}
          onHide={onHide}
          onMute={onMute}
        />
      );

    default:
      // TypeScript exhaustiveness check
      const _exhaustive: never = item;
      return null;
  }
};
