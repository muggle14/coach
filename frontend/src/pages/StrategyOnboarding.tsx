import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SessionLayout } from "@/layouts/SessionLayout";
import { useSessionStore, Goal, Persona } from "@/store/sessionStore";
import { TrendingUp, Users, MessageSquare, Heart, Target, Briefcase, UserCircle, Building2, Package, X, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const GOALS = [
  { 
    id: "influence", 
    label: "Influence", 
    icon: TrendingUp,
    tone: "diplomatic",
    preview: "I'd like to explore an approach that could benefit both our teams..."
  },
  { 
    id: "negotiation", 
    label: "Negotiation", 
    icon: Briefcase,
    tone: "data-led",
    preview: "Based on our Q2 metrics, here's what I'm proposing..."
  },
  { 
    id: "clarity", 
    label: "Clarity", 
    icon: MessageSquare,
    tone: "direct",
    preview: "BLUF: Here's what I need and why it matters..."
  },
  { 
    id: "empathy", 
    label: "Empathy", 
    icon: Heart,
    tone: "diplomatic",
    preview: "I understand this is challenging. Let's find a path that works for everyone..."
  },
  { 
    id: "strategy", 
    label: "Strategy", 
    icon: Target,
    tone: "data-led",
    preview: "Looking at our objectives, the optimal path forward is..."
  },
];

const PERSONAS = [
  { 
    id: "manager", 
    label: "Manager", 
    icon: UserCircle,
    desc: "Report to a leader",
    assertiveness: "medium",
    jargon: "low"
  },
  { 
    id: "peer", 
    label: "Peer", 
    icon: Users,
    desc: "Collaborate with equals",
    assertiveness: "medium",
    jargon: "medium"
  },
  { 
    id: "exec", 
    label: "Executive", 
    icon: Building2,
    desc: "Present to leadership",
    assertiveness: "high",
    jargon: "high"
  },
  { 
    id: "vendor", 
    label: "Vendor", 
    icon: Package,
    desc: "Negotiate externally",
    assertiveness: "high",
    jargon: "low"
  },
];

// Sortable Pill Component
function SortablePill({ id, label, onRemove }: { id: string; label: string; onRemove: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-2 rounded-full border-2 border-primary bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-md",
        isDragging && "cursor-grabbing"
      )}
    >
      <button
        type="button"
        className="cursor-grab touch-none focus:outline-none"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        className="ml-1 rounded-full hover:bg-primary-foreground/20 focus:outline-none focus:ring-2 focus:ring-primary-foreground/50"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function StrategyOnboarding() {
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  const [selectedGoals, setSelectedGoals] = useState<string[]>(sessionStore.goals || []);
  const [selectedPersona, setSelectedPersona] = useState<string>("");
  const [selectedThemes, setSelectedThemes] = useState<string[]>(sessionStore.selectedThemes || []);
  const [availableThemes, setAvailableThemes] = useState<Array<{ id: string; name: string; tags: string[] }>>([]);

  // Load themes from localStorage
  useEffect(() => {
    const savedThemes = localStorage.getItem("strategy-coach-themes");
    if (savedThemes) {
      try {
        const themes = JSON.parse(savedThemes);
        setAvailableThemes(themes);
      } catch (error) {
        console.error("Failed to load themes:", error);
      }
    }
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    sessionStore.setGoals(selectedGoals as Goal[]);
    sessionStore.setPersona(selectedPersona as Persona);
    sessionStore.setSelectedThemes(selectedThemes);
    
    navigate("/warmup");
  };

  const handleSkip = () => {
    sessionStore.setGoals(["influence"]);
    sessionStore.setPersona("peer");
    sessionStore.setSelectedThemes([]);
    navigate("/warmup");
  };

  const toggleTheme = (themeId: string) => {
    setSelectedThemes((prev) =>
      prev.includes(themeId)
        ? prev.filter((id) => id !== themeId)
        : [...prev, themeId]
    );
  };

  const toggleGoal = (goalId: string) => {
    setSelectedGoals((prev) => 
      prev.includes(goalId)
        ? prev.filter((id) => id !== goalId)
        : [...prev, goalId]
    );
  };

  const removeGoal = (goalId: string) => {
    setSelectedGoals((prev) => prev.filter((id) => id !== goalId));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setSelectedGoals((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const selectedGoalData = selectedGoals.length === 1 ? GOALS.find(g => g.id === selectedGoals[0]) : null;

  return (
    <SessionLayout>
      <div className="flex min-h-full items-center justify-center py-8">
      <Card className="w-full max-w-4xl shadow-soft-xl">
        <CardHeader className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSkip}
            className="absolute right-6 top-6 text-muted-foreground hover:text-foreground"
          >
            Skip
          </Button>
          <CardTitle className="text-h1">What brings you here?</CardTitle>
          <CardDescription className="text-body-lg">
            Pick a goal and persona. We'll tailor the session to your needs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Goal Selection */}
            <div className="space-y-4">
              <label className="text-sm font-semibold text-foreground">
                1. Choose your focus
              </label>

              {/* Selected Pills (Reorderable) */}
              {selectedGoals.length > 0 && (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={selectedGoals}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="flex flex-wrap gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-3">
                      <p className="w-full text-xs font-medium text-muted-foreground mb-1">
                        Selected (drag to reorder priority):
                      </p>
                      {selectedGoals.map((goalId) => {
                        const goal = GOALS.find((g) => g.id === goalId);
                        return goal ? (
                          <SortablePill
                            key={goalId}
                            id={goalId}
                            label={goal.label}
                            onRemove={() => removeGoal(goalId)}
                          />
                        ) : null;
                      })}
                    </div>
                  </SortableContext>
                </DndContext>
              )}

              {/* Goal Chips Grid */}
              <div className="flex flex-wrap gap-3">
                {GOALS.map((goal) => {
                  const Icon = goal.icon;
                  const isSelected = selectedGoals.includes(goal.id);
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => toggleGoal(goal.id)}
                      className={cn(
                        "flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-medium transition-all hover:shadow-md",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                          : "border-border bg-card text-foreground hover:border-primary/50"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {goal.label}
                    </button>
                  );
                })}
              </div>

              {/* Inline Preview */}
              {selectedGoalData && (
                <Card className="border-primary/30 bg-primary/5 shadow-soft">
                  <CardContent className="py-4">
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      See how I'd say it:
                    </p>
                    <p className="text-sm italic text-foreground">
                      "{selectedGoalData.preview}"
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Chip
                        variant={
                          selectedGoalData.tone === "direct"
                            ? "solid-direct"
                            : selectedGoalData.tone === "diplomatic"
                            ? "solid-diplomatic"
                            : "solid-data-led"
                        }
                        size="sm"
                      >
                        {selectedGoalData.tone.charAt(0).toUpperCase() + selectedGoalData.tone.slice(1)} tone
                      </Chip>
                      <span className="text-xs text-muted-foreground">
                        • Micro-drills loaded
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Persona Selection */}
            <div className="space-y-4">
              <label className="text-sm font-semibold text-foreground">
                2. Who are you talking to?
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {PERSONAS.map((persona) => {
                  const Icon = persona.icon;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => setSelectedPersona(persona.id)}
                      className={cn(
                        "flex items-start gap-3 rounded-lg border-2 p-4 text-left transition-all hover:shadow-md",
                        selectedPersona === persona.id
                          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                          : "border-border bg-card hover:border-primary/30"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
                          selectedPersona === persona.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-foreground">{persona.label}</div>
                        <div className="mt-1 text-sm text-muted-foreground">{persona.desc}</div>
                        {selectedPersona === persona.id && (
                          <div className="mt-2 flex gap-2">
                            <Chip variant="outline" size="sm">
                              {persona.assertiveness} assertiveness
                            </Chip>
                            <Chip variant="outline" size="sm">
                              {persona.jargon} jargon
                            </Chip>
                          </div>
                        )}
                      </div>
                      {selectedPersona === persona.id && (
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-color text-white">
                          <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme Selection (optional) */}
            {availableThemes.length > 0 && (
              <div className="space-y-4">
                <label className="text-sm font-semibold text-foreground">
                  3. Choose practice themes (optional)
                </label>
                <p className="text-xs text-muted-foreground">
                  Select themes to guide your session recommendations
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableThemes.map((theme) => (
                    <Chip
                      key={theme.id}
                      variant={selectedThemes.includes(theme.id) ? "solid-direct" : "outline"}
                      size="sm"
                      className="cursor-pointer transition-all"
                      onClick={() => toggleTheme(theme.id)}
                    >
                      {theme.name}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {/* Primary CTA */}
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={selectedGoals.length === 0 || !selectedPersona}
            >
              Start Session
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
    </SessionLayout>
  );
}
