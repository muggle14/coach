import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeModal } from "@/components/ThemeModal";
import { PulseRenderer } from "@/components/pulse/PulseRenderer";
import { PulseCardSkeleton } from "@/components/pulse/PulseCardSkeleton";
import { X } from "lucide-react";
import type { Theme } from "@/pages/Themes";
import type { PulseItem, PulseFilters, PulseSavedView } from "@/types/pulse";
import { SAMPLE_PULSE_DATA } from "@/lib/pulseData";
import { useToast } from "@/hooks/use-toast";
import { 
  TrendingUp, 
  Star, 
  Plus, 
  Sparkles, 
  FileText, 
  Download, 
  Play,
  AlertCircle,
  Lightbulb,
  ChevronDown,
  Building2,
  Search as SearchIcon,
  RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_SAVED_VIEWS: PulseSavedView[] = [
  { id: 'today', label: 'Today', dateRange: 'today' },
  { id: 'week', label: 'This Week', dateRange: '7d' },
  { id: 'incidents', label: 'Incidents', filters: { type: 'all', source: 'all', impact: 'high' }, dateRange: '7d' },
  { id: 'wins', label: 'Wins', filters: { type: 'theme_suggestion', source: 'all', impact: 'all' }, dateRange: '7d' },
  { id: 'themes', label: 'New Themes', filters: { type: 'theme_suggestion', source: 'all', impact: 'all' }, dateRange: '7d' },
];

const TRENDING_TAGS = [
  { tag: 'bluf', count: 24 },
  { tag: 'boundary', count: 18 },
  { tag: 'empathy', count: 16 },
  { tag: 'data-led', count: 14 },
  { tag: 'trade-off', count: 12 },
  { tag: 'timeline', count: 10 },
  { tag: 'scope', count: 8 },
  { tag: 'budget', count: 6 },
];

const TOP_OBJECTIONS = [
  { text: 'Timeline is fixed', count: 12 },
  { text: 'This is a priority', count: 9 },
  { text: 'Team can stretch', count: 7 },
  { text: 'No budget for that', count: 6 },
  { text: 'Already decided', count: 5 },
];

const FILTERS_STORAGE_KEY = "pulse-filters";
const SAVED_VIEW_STORAGE_KEY = "pulse-saved-view";
const CUSTOM_VIEWS_STORAGE_KEY = "pulse-custom-views";

export default function Pulse() {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Load custom views from localStorage
  const [customViews, setCustomViews] = useState<PulseSavedView[]>(() => {
    const saved = localStorage.getItem(CUSTOM_VIEWS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  // Combine default and custom views
  const allViews = useMemo(() => [...DEFAULT_SAVED_VIEWS, ...customViews], [customViews]);

  // Load saved filters and view from localStorage
  const [filters, setFilters] = useState<PulseFilters>(() => {
    const saved = localStorage.getItem(FILTERS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { type: 'all', source: 'all', impact: 'all' };
      }
    }
    return { type: 'all', source: 'all', impact: 'all' };
  });

  const [selectedView, setSelectedView] = useState(() => {
    return localStorage.getItem(SAVED_VIEW_STORAGE_KEY) || 'today';
  });

  const [dateRange, setDateRange] = useState('7d');
  const [sortBy, setSortBy] = useState('relevance');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showSaveViewDialog, setShowSaveViewDialog] = useState(false);
  const [newViewName, setNewViewName] = useState('');
  const [selectedItemForTheme, setSelectedItemForTheme] = useState<PulseItem | null>(null);
  const [savedItems, setSavedItems] = useState<Set<string>>(new Set());
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [focusedCardIndex, setFocusedCardIndex] = useState(-1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [displayedItemsCount, setDisplayedItemsCount] = useState(10);
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const feedContainerRef = useRef<HTMLDivElement>(null);

  // Persist custom views to localStorage
  useEffect(() => {
    localStorage.setItem(CUSTOM_VIEWS_STORAGE_KEY, JSON.stringify(customViews));
  }, [customViews]);

  // Persist filters to localStorage
  useEffect(() => {
    localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
  }, [filters]);

  // Persist selected view to localStorage
  useEffect(() => {
    localStorage.setItem(SAVED_VIEW_STORAGE_KEY, selectedView);
  }, [selectedView]);

  const handleRefresh = () => {
    setLastRefreshed(new Date());
    toast({ title: "Refreshed", description: "Pulse feed updated with latest insights" });
  };

  useEffect(() => {
    // Auto-refresh every 5 minutes
    const interval = setInterval(() => {
      setLastRefreshed(new Date());
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Focus search on "/"
      if (e.key === '/' && !showSaveViewDialog && !showThemeModal) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // Card navigation with Up/Down
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const maxIndex = Math.min(displayedItemsCount, filteredItems.length) - 1;
        
        if (e.key === 'ArrowDown') {
          setFocusedCardIndex(prev => (prev < maxIndex ? prev + 1 : prev));
        } else {
          setFocusedCardIndex(prev => (prev > 0 ? prev - 1 : 0));
        }
      }

      // Enter to trigger primary action (Use as Theme)
      if (e.key === 'Enter' && focusedCardIndex >= 0) {
        const displayedItems = filteredItemsMemo.slice(0, displayedItemsCount);
        const item = displayedItems[focusedCardIndex];
        if (item) {
          handleUseAsTheme(item);
        }
      }

      // Escape to clear focus
      if (e.key === 'Escape') {
        setFocusedCardIndex(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedCardIndex, displayedItemsCount, showSaveViewDialog, showThemeModal]);

  // Apply saved view filters
  useEffect(() => {
    const view = allViews.find(v => v.id === selectedView);
    if (view?.filters) {
      setFilters(prev => ({ ...prev, ...view.filters }));
    }
    if (view?.dateRange) {
      setDateRange(view.dateRange);
    }
  }, [selectedView, allViews]);

  const handleSaveItem = (itemId: string) => {
    setSavedItems(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
        toast({ title: "Removed from saved", description: "Item removed from your saved items" });
      } else {
        next.add(itemId);
        toast({ title: "Saved", description: "Item added to your saved items" });
      }
      return next;
    });
  };

  const handleUseAsTheme = (item: PulseItem) => {
    setSelectedItemForTheme(item);
    setShowThemeModal(true);
  };

  const handleThemeSave = (name: string, tags: string[], source?: string, notes?: string, sourceInsight?: { title: string; description: string }) => {
    const getSourceInsight = (): { title: string; description: string } | undefined => {
      if (sourceInsight) return sourceInsight;
      if (!selectedItemForTheme) return undefined;

      const item = selectedItemForTheme;
      if (item.type === 'insight') {
        return { title: item.title, description: item.bullets.join('\n') };
      }
      if (item.type === 'changelog') {
        return { title: item.title, description: item.items.join('\n') };
      }
      if (item.type === 'metric' || item.type === 'trend') {
        return { title: item.label, description: item.type === 'trend' ? item.takeaway : `${item.value}${item.unit}` };
      }
      if (item.type === 'theme_suggestion') {
        return { title: item.name, description: item.rationale };
      }
      if (item.type === 'snippet') {
        return { title: `${item.highlight} example`, description: item.excerpt };
      }
      return undefined;
    };

    const newTheme: Theme = {
      id: `theme-${Date.now()}`,
      name,
      tags,
      source: source || "Pulse",
      notes,
      lastUpdated: new Date().toISOString(),
      sourceInsight: getSourceInsight(),
    };
    
    const themes = JSON.parse(localStorage.getItem("strategy-coach-themes") || "[]");
    themes.push(newTheme);
    localStorage.setItem("strategy-coach-themes", JSON.stringify(themes));
    
    setShowThemeModal(false);
    setSelectedItemForTheme(null);
    toast({ title: "Theme saved", description: `"${name}" saved to your themes` });
  };

  const handleSaveCurrentView = () => {
    if (!newViewName.trim()) {
      toast({
        title: "View name required",
        description: "Please enter a name for your view",
        variant: "destructive",
      });
      return;
    }

    const newView: PulseSavedView = {
      id: `custom-${Date.now()}`,
      label: newViewName,
      filters: { ...filters },
      dateRange: dateRange as '7d' | '30d' | 'today',
    };

    setCustomViews(prev => [...prev, newView]);
    setSelectedView(newView.id);
    setNewViewName('');
    setShowSaveViewDialog(false);
    toast({
      title: "View saved",
      description: `"${newViewName}" has been saved`,
    });
  };

  const handleDeleteView = (viewId: string) => {
    setCustomViews(prev => prev.filter(v => v.id !== viewId));
    if (selectedView === viewId) {
      setSelectedView('today');
    }
    toast({
      title: "View deleted",
      description: "Saved view has been removed",
    });
  };

  const handleShare = (item: PulseItem) => {
    const getTitle = (item: PulseItem): string => {
      if (item.type === 'insight' || item.type === 'changelog') return item.title;
      if (item.type === 'metric' || item.type === 'trend') return item.label;
      if (item.type === 'theme_suggestion') return item.name;
      if (item.type === 'snippet') return `${item.highlight} example`;
      return '';
    };
    
    const getDescription = (item: PulseItem): string => {
      if (item.type === 'insight') return item.bullets.join('\n');
      if (item.type === 'trend') return item.takeaway;
      if (item.type === 'theme_suggestion') return item.rationale;
      if (item.type === 'snippet') return item.excerpt;
      if (item.type === 'changelog') return item.items.join('\n');
      return '';
    };

    const shareText = `${getTitle(item)}\n\n${getDescription(item)}`;
    navigator.clipboard.writeText(shareText);
    toast({ title: "Copied to clipboard", description: "Item content ready to share" });
  };

  const handlePractice = (item: PulseItem) => {
    if (item.type === 'snippet') {
      navigate(`/onboarding?practice=${item.highlight}`);
    }
  };

  const handleGenerateBrief = async () => {
    setIsGeneratingBrief(true);
    
    try {
      // Get top 3 high-impact insights
      const topInsights = filteredItemsMemo
        .filter(item => item.type === 'insight' && item.impact === 'high')
        .slice(0, 3);

      if (topInsights.length === 0) {
        toast({
          title: "No insights available",
          description: "There are no high-impact insights to generate a brief from",
          variant: "destructive",
        });
        setIsGeneratingBrief(false);
        return;
      }

      // Format insights for the brief
      const insightsText = topInsights
        .map((item, i) => {
          if (item.type === 'insight') {
            return `${i + 1}. ${item.title}\n${item.bullets.map(b => `   - ${b}`).join('\n')}`;
          }
          return '';
        })
        .join('\n\n');

      const briefMarkdown = `# BLUF: Pulse Brief

**Generated:** ${new Date().toLocaleDateString()}

## Top Insights

${insightsText}

---
*This brief was automatically generated from your top ${topInsights.length} high-impact insights.*`;

      // Copy to clipboard
      await navigator.clipboard.writeText(briefMarkdown);
      
      toast({
        title: "Brief generated",
        description: "BLUF digest copied to clipboard",
      });
    } catch (error) {
      console.error('Error generating brief:', error);
      toast({
        title: "Error",
        description: "Failed to generate brief",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const handleExportCSV = () => {
    try {
      // Create CSV header
      const headers = ['Type', 'Title', 'Impact', 'Tags', 'Timestamp'];
      
      // Create CSV rows
      const rows = filteredItemsMemo.map(item => {
        const type = item.type;
        let title = '';
        let impact = '';
        let tags = '';
        
        if (item.type === 'insight' || item.type === 'changelog') {
          title = item.title;
          if (item.type === 'insight') {
            impact = item.impact;
            tags = item.tags.join('; ');
          }
        } else if (item.type === 'metric' || item.type === 'trend') {
          title = item.label;
        } else if (item.type === 'theme_suggestion') {
          title = item.name;
          tags = item.tags.join('; ');
        } else if (item.type === 'snippet') {
          title = `${item.highlight} example`;
        }
        
        const timestamp = new Date(item.ts).toLocaleString();
        
        return [type, title, impact, tags, timestamp]
          .map(field => `"${field.replace(/"/g, '""')}"`)
          .join(',');
      });

      const csv = [headers.join(','), ...rows].join('\n');
      
      // Create download
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pulse-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Export complete",
        description: `Exported ${rows.length} items to CSV`,
      });
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast({
        title: "Export failed",
        description: "Failed to export data to CSV",
        variant: "destructive",
      });
    }
  };

  const handleTagClick = (tag: string) => {
    if (activeTags.includes(tag)) {
      setActiveTags(prev => prev.filter(t => t !== tag));
    } else {
      setActiveTags(prev => [...prev, tag]);
    }
  };

  const handleRemoveTag = (tag: string) => {
    setActiveTags(prev => prev.filter(t => t !== tag));
  };

  // Filter and sort items - memoized separately for keyboard nav
  const filteredItemsMemo = useMemo(() => {
    let items = SAMPLE_PULSE_DATA;

    // Apply type filter
    if (filters.type !== 'all') {
      items = items.filter(item => item.type === filters.type);
    }

    // Apply source filter
    if (filters.source !== 'all') {
      items = items.filter(item => {
        if (item.type === 'insight') {
          return item.source === filters.source;
        }
        return true;
      });
    }

    // Apply impact filter
    if (filters.impact !== 'all') {
      items = items.filter(item => {
        if (item.type === 'insight') {
          return item.impact === filters.impact;
        }
        return true;
      });
    }

    // Apply active tags filter
    if (activeTags.length > 0) {
      items = items.filter(item => {
        if (item.type === 'insight' || item.type === 'theme_suggestion') {
          return activeTags.some(tag => item.tags.includes(tag));
        }
        if (item.type === 'snippet') {
          return activeTags.includes(item.highlight);
        }
        return false;
      });
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item => {
        if (item.type === 'insight' || item.type === 'changelog') {
          return item.title.toLowerCase().includes(query);
        }
        if (item.type === 'metric' || item.type === 'trend') {
          return item.label.toLowerCase().includes(query);
        }
        if (item.type === 'theme_suggestion') {
          return item.name.toLowerCase().includes(query);
        }
        if (item.type === 'snippet') {
          return item.excerpt.toLowerCase().includes(query);
        }
        return false;
      });
    }

    // Sort items
    if (sortBy === 'recent') {
      items = [...items].sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());
    } else if (sortBy === 'impact') {
      items = [...items].sort((a, b) => {
        const impactOrder = { high: 3, medium: 2, low: 1 };
        const aImpact = a.type === 'insight' ? impactOrder[a.impact] : 0;
        const bImpact = b.type === 'insight' ? impactOrder[b.impact] : 0;
        return bImpact - aImpact;
      });
    }

    return items;
  }, [filters, searchQuery, sortBy, activeTags]);

  const filteredItems = filteredItemsMemo;

  // Infinite scroll handler
  const handleScroll = useCallback(() => {
    if (!feedContainerRef.current || isLoadingMore) return;

    const { scrollTop, scrollHeight, clientHeight } = feedContainerRef.current;
    const threshold = 200; // Load more when 200px from bottom

    if (scrollHeight - scrollTop - clientHeight < threshold) {
      if (displayedItemsCount < filteredItems.length) {
        setIsLoadingMore(true);
        // Simulate loading delay
        setTimeout(() => {
          setDisplayedItemsCount(prev => Math.min(prev + 10, filteredItems.length));
          setIsLoadingMore(false);
        }, 500);
      }
    }
  }, [displayedItemsCount, filteredItems.length, isLoadingMore]);

  useEffect(() => {
    const container = feedContainerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Reset displayed count when filters change
  useEffect(() => {
    setDisplayedItemsCount(10);
    setFocusedCardIndex(-1);
  }, [filters, searchQuery, sortBy, activeTags]);

  const getRelativeTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const getSourceInsightForModal = (): { title: string; description: string } | undefined => {
    if (!selectedItemForTheme) return undefined;

    const item = selectedItemForTheme;
    if (item.type === 'insight') {
      return { title: item.title, description: item.bullets.join('\n') };
    }
    if (item.type === 'changelog') {
      return { title: item.title, description: item.items.join('\n') };
    }
    if (item.type === 'metric') {
      return { title: item.label, description: `Current value: ${item.value}${item.unit}` };
    }
    if (item.type === 'trend') {
      return { title: item.label, description: item.takeaway };
    }
    if (item.type === 'theme_suggestion') {
      return { title: item.name, description: item.rationale };
    }
    if (item.type === 'snippet') {
      return { title: `${item.highlight} pattern`, description: item.excerpt };
    }
    return undefined;
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="flex items-center justify-between gap-4 px-6 py-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              placeholder="Search insights... (Press / to focus)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Active Tags */}
          {activeTags.length > 0 && (
            <div className="flex items-center gap-2">
              {activeTags.map(tag => (
                <Badge
                  key={tag}
                  variant="default"
                  className="gap-1 pr-1"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 rounded-full hover:bg-primary-foreground/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {/* Date Range */}
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="recent">Recent</SelectItem>
              <SelectItem value="impact">Impact</SelectItem>
            </SelectContent>
          </Select>

          {/* Last Refreshed */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Last refreshed {getRelativeTime(lastRefreshed)}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={handleRefresh}
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => navigate('/onboarding')}
            >
              <Play className="h-3.5 w-3.5" />
              New Session
            </Button>
            <Button
              size="sm"
              className="gap-2"
              onClick={() => {
                setSelectedItemForTheme(null);
                setShowThemeModal(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Create Theme
            </Button>
          </div>
        </div>
      </div>

      {/* Save View Dialog */}
      {showSaveViewDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border bg-card p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Save Current View</h3>
            <p className="text-sm text-muted-foreground mb-4">
              This will save your current filters, search, and sort settings as a reusable view.
            </p>
            <Input
              placeholder="View name (e.g., High Impact This Week)"
              value={newViewName}
              onChange={(e) => setNewViewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSaveCurrentView();
                }
              }}
              className="mb-4"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSaveViewDialog(false);
                  setNewViewName('');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveCurrentView}>
                Save View
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
      <ThemeModal
        isOpen={showThemeModal}
        onClose={() => {
          setShowThemeModal(false);
          setSelectedItemForTheme(null);
        }}
        onSave={handleThemeSave}
        source={selectedItemForTheme ? `Pulse - ${selectedItemForTheme.type}` : "Pulse"}
        sourceInsight={getSourceInsightForModal()}
      />

      {/* Left Sidebar */}
      <aside className="w-[280px] border-r border-border bg-card p-6 overflow-y-auto">
        {/* Workspace Switcher */}
        <div className="mb-6">
          <Button 
            variant="outline" 
            className="w-full justify-between"
            onClick={() => {}}
          >
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="text-sm font-medium">My Workspace</span>
            </div>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>

        {/* Saved Views */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Saved Views
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => setShowSaveViewDialog(true)}
              title="Save current view"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="space-y-1">
            {allViews.map((view) => {
              const isCustom = view.id.startsWith('custom-');
              const Icon = view.id === 'today' ? Sparkles :
                           view.id === 'week' ? TrendingUp :
                           view.id === 'incidents' ? AlertCircle :
                           view.id === 'wins' || view.id === 'themes' ? Star :
                           Lightbulb;
              return (
                <div key={view.id} className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedView(view.id)}
                    className={cn(
                      "flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                      selectedView === view.id
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{view.label}</span>
                  </button>
                  {isCustom && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteView(view.id)}
                      title="Delete view"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 space-y-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Filters
          </h3>
          
          <div>
            <label className="mb-2 block text-xs text-muted-foreground">Type</label>
            <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value as any }))}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="insight">Insight</SelectItem>
                <SelectItem value="trend">Trend</SelectItem>
                <SelectItem value="metric">Metric</SelectItem>
                <SelectItem value="changelog">Changelog</SelectItem>
                <SelectItem value="theme_suggestion">Theme Suggestion</SelectItem>
                <SelectItem value="snippet">Snippet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-xs text-muted-foreground">Source</label>
            <Select value={filters.source} onValueChange={(value) => setFilters(prev => ({ ...prev, source: value as any }))}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="calls">Calls</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="docs">Docs</SelectItem>
                <SelectItem value="coach">Coach</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-xs text-muted-foreground">Impact</label>
            <Select value={filters.impact} onValueChange={(value) => setFilters(prev => ({ ...prev, impact: value as any }))}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Impact</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Date Range Picker */}
        <div>
          <h3 className="mb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Date Range
          </h3>
          <div className="space-y-1">
            {['today', '7d', '30d'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={cn(
                  "w-full px-3 py-2 rounded-lg text-sm text-left transition-colors",
                  dateRange === range
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {range === 'today' ? 'Today' : range === '7d' ? 'Last 7 days' : 'Last 30 days'}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Center Feed */}
      <main ref={feedContainerRef} className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl space-y-4">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground">No items match your filters</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setFilters({ type: 'all', source: 'all', impact: 'all' })}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              {filteredItems.slice(0, displayedItemsCount).map((item, index) => (
                <div
                  key={item.id}
                  className={cn(
                    "transition-all",
                    focusedCardIndex === index && "ring-2 ring-primary ring-offset-2"
                  )}
                  tabIndex={0}
                  onFocus={() => setFocusedCardIndex(index)}
                >
                  <PulseRenderer
                    item={item}
                    onSave={() => handleSaveItem(item.id)}
                    onShare={() => handleShare(item)}
                    onUseAsTheme={() => handleUseAsTheme(item)}
                    onPractice={() => handlePractice(item)}
                    onHide={() => toast({ title: "Hidden", description: "Item hidden from feed" })}
                    onMute={() => toast({ title: "Muted", description: "Source muted" })}
                  />
                </div>
              ))}
              
              {/* Loading skeleton for infinite scroll */}
              {isLoadingMore && (
                <>
                  <PulseCardSkeleton />
                  <PulseCardSkeleton />
                  <PulseCardSkeleton />
                </>
              )}

              {/* End of feed message */}
              {displayedItemsCount >= filteredItems.length && filteredItems.length > 0 && (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  You've reached the end of your feed
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Right Rail */}
      <aside className="w-[360px] border-l border-border bg-card p-6 overflow-y-auto">
        {/* Trending Tags */}
        <div className="mb-6">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Trending Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {TRENDING_TAGS.map(({ tag, count }) => {
              const size = count > 20 ? 'text-base' : count > 15 ? 'text-sm' : 'text-xs';
              return (
                <Badge
                  key={tag}
                  variant={activeTags.includes(tag) ? "default" : "secondary"}
                  className={cn(
                    "cursor-pointer transition-all hover:scale-105 hover:shadow-md",
                    size
                  )}
                  onClick={() => handleTagClick(tag)}
                >
                  {tag} <span className="ml-1 text-xs opacity-70">({count})</span>
                </Badge>
              );
            })}
          </div>
        </div>

        {/* Top Objections */}
        <div className="mb-6">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Top Objections This Week
          </h3>
          <div className="space-y-2">
            {TOP_OBJECTIONS.map((objection, index) => (
              <button
                key={objection.text}
                className="flex w-full items-center justify-between rounded-lg border border-border bg-background p-3 text-left transition-colors hover:bg-accent"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <span className="text-sm text-foreground">{objection.text}</span>
                </div>
                <Badge variant="outline" className="shrink-0">
                  {objection.count}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-6">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Quick Actions
          </h3>
          <div className="space-y-2">
            <Button 
              variant="outline" 
              className="w-full justify-start gap-2"
              onClick={handleGenerateBrief}
              disabled={isGeneratingBrief}
            >
              <FileText className="h-4 w-4" />
              {isGeneratingBrief ? "Generating..." : "Generate Brief"}
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start gap-2"
              onClick={handleExportCSV}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button 
              className="w-full justify-start gap-2"
              onClick={() => navigate('/onboarding')}
            >
              <Play className="h-4 w-4" />
              New Session
            </Button>
          </div>
        </div>

        {/* Key Metrics Sparklines */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Key Metrics
          </h3>
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Ask Acceptance</span>
                <span className="text-sm font-semibold text-success">73%</span>
              </div>
              <div className="h-8 flex items-end gap-0.5">
                {[61, 63, 65, 68, 70, 71, 73].map((value, i) => {
                  const maxValue = 73;
                  const height = (value / maxValue) * 100;
                  return (
                    <div
                      key={i}
                      className="flex-1 bg-success/30 rounded-sm transition-all hover:bg-success/50"
                      style={{ height: `${height}%` }}
                      title={`${value}%`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Filler Words</span>
                <span className="text-sm font-semibold text-primary">5.2%</span>
              </div>
              <div className="h-8 flex items-end gap-0.5">
                {[7.8, 7.2, 6.9, 6.5, 6.1, 5.8, 5.2].map((value, i) => {
                  const maxValue = 7.8;
                  const height = (value / maxValue) * 100;
                  return (
                    <div
                      key={i}
                      className="flex-1 bg-primary/30 rounded-sm transition-all hover:bg-primary/50"
                      style={{ height: `${height}%` }}
                      title={`${value}%`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Avg Pause (sec)</span>
                <span className="text-sm font-semibold text-foreground">1.8s</span>
              </div>
              <div className="h-8 flex items-end gap-0.5">
                {[2.5, 2.3, 2.1, 2.0, 1.9, 1.85, 1.8].map((value, i) => {
                  const maxValue = 2.5;
                  const height = (value / maxValue) * 100;
                  return (
                    <div
                      key={i}
                      className="flex-1 bg-accent rounded-sm transition-all hover:bg-accent/70"
                      style={{ height: `${height}%` }}
                      title={`${value}s`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </aside>
      </div>
    </div>
  );
}
