import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeModal } from "@/components/ThemeModal";
import { Plus, Edit, Trash2, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface Theme {
  id: string;
  name: string;
  tags: string[];
  source?: string; // Source of the theme (e.g., "Pulse Insight", "Manual")
  notes?: string; // Additional notes
  lastUpdated: string;
  sourceInsight?: {
    title: string;
    description: string;
  };
}

const THEMES_STORAGE_KEY = "strategy-coach-themes";

const Themes = () => {
  const { toast } = useToast();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [editingTheme, setEditingTheme] = useState<Theme | null>(null);
  const [deletingTheme, setDeletingTheme] = useState<Theme | null>(null);

  // Load themes from localStorage
  useEffect(() => {
    const savedThemes = localStorage.getItem(THEMES_STORAGE_KEY);
    if (savedThemes) {
      try {
        setThemes(JSON.parse(savedThemes));
      } catch (error) {
        console.error("Failed to load themes:", error);
      }
    }
  }, []);

  // Save themes to localStorage
  const saveThemes = (updatedThemes: Theme[]) => {
    localStorage.setItem(THEMES_STORAGE_KEY, JSON.stringify(updatedThemes));
    setThemes(updatedThemes);
  };

  const handleCreateTheme = () => {
    setEditingTheme(null);
    setShowThemeModal(true);
  };

  const handleEditTheme = (theme: Theme) => {
    setEditingTheme(theme);
    setShowThemeModal(true);
  };

  const handleDeleteTheme = (theme: Theme) => {
    setDeletingTheme(theme);
  };

  const confirmDelete = () => {
    if (deletingTheme) {
      const updatedThemes = themes.filter(t => t.id !== deletingTheme.id);
      saveThemes(updatedThemes);
      toast({
        title: "Theme deleted",
        description: `"${deletingTheme.name}" has been removed`,
      });
      setDeletingTheme(null);
    }
  };

  const handleSaveTheme = (themeName: string, tags: string[], source?: string, notes?: string, sourceInsight?: { title: string; description: string }) => {
    if (editingTheme) {
      // Update existing theme
      const updatedThemes = themes.map(t =>
        t.id === editingTheme.id
          ? { ...t, name: themeName, tags, source, notes, lastUpdated: new Date().toISOString() }
          : t
      );
      saveThemes(updatedThemes);
      toast({
        title: "Theme updated",
        description: `"${themeName}" has been updated`,
      });
    } else {
      // Create new theme
      const newTheme: Theme = {
        id: `theme-${Date.now()}`,
        name: themeName,
        tags,
        source: source || "Manual",
        notes,
        lastUpdated: new Date().toISOString(),
        sourceInsight,
      };
      saveThemes([...themes, newTheme]);
      toast({
        title: "Theme saved",
        description: `"${themeName}" has been added to your themes`,
      });
    }
    setShowThemeModal(false);
    setEditingTheme(null);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-h1">Themes</h1>
            <p className="mt-2 text-body text-muted-foreground">
              Manage your practice themes and focus areas
            </p>
          </div>
          <Button onClick={handleCreateTheme} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Theme
          </Button>
        </div>

        {/* Themes Grid */}
        {themes.length === 0 ? (
          <Card className="shadow-soft">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-center text-muted-foreground">
                No themes yet. Create your first theme to organize your practice sessions.
              </p>
              <Button onClick={handleCreateTheme} className="mt-4 gap-2">
                <Plus className="h-4 w-4" />
                Create Theme
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {themes.map((theme) => (
              <Card key={theme.id} className="shadow-soft-xl transition-all hover:shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-h3">{theme.name}</CardTitle>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditTheme(theme)}
                        className="h-8 w-8"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteTheme(theme)}
                        className="h-8 w-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <CardDescription className="flex items-center gap-2 text-xs">
                    <Calendar className="h-3 w-3" />
                    Updated {new Date(theme.lastUpdated).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Source */}
                  {theme.source && (
                    <div className="text-xs text-muted-foreground">
                      Source: {theme.source}
                    </div>
                  )}

                  {/* Tags */}
                  {theme.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {theme.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Notes */}
                  {theme.notes && (
                    <p className="text-xs text-foreground/80 leading-relaxed">
                      {theme.notes}
                    </p>
                  )}

                  {/* Source Insight */}
                  {theme.sourceInsight && (
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-2">
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        From Insight:
                      </p>
                      <p className="text-xs font-medium">{theme.sourceInsight.title}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Theme Modal */}
      <ThemeModal
        isOpen={showThemeModal}
        onClose={() => {
          setShowThemeModal(false);
          setEditingTheme(null);
        }}
        onSave={handleSaveTheme}
        source={editingTheme?.source}
        initialTheme={editingTheme ? {
          name: editingTheme.name,
          tags: editingTheme.tags,
          notes: editingTheme.notes,
        } : undefined}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingTheme} onOpenChange={() => setDeletingTheme(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Theme?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingTheme?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Themes;
