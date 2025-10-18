import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { usePrivacy } from "@/hooks/usePrivacy";
import { useToast } from "@/hooks/use-toast";
import { Shield, Eye, EyeOff, Trash2, AlertTriangle } from "lucide-react";

const Settings = () => {
  const { settings, isLoading, updateSettings, redactText } = usePrivacy();
  const { toast } = useToast();
  const [previewText] = useState(
    "Hi John Smith, thanks for reaching out. I'll send the details to john.smith@company.com by end of day."
  );

  // Mock session data with lifecycle info
  const mockSessions = [
    {
      id: "session-1",
      title: "Manager 1:1 - Q2 Planning",
      createdAt: "2025-01-15",
      deletesAt: "2025-02-14",
      daysRemaining: 15,
    },
    {
      id: "session-2",
      title: "Feedback Session - Project Alpha",
      createdAt: "2025-01-20",
      deletesAt: "2025-02-19",
      daysRemaining: 20,
    },
  ];

  const handleDeleteSession = async (sessionId: string) => {
    try {
      // Would call API: POST /api/summary/delete
      // const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-session`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ sessionId }),
      // });

      toast({
        title: "Session deleted",
        description: "Session data has been permanently removed.",
      });
    } catch (error) {
      console.error("Failed to delete session:", error);
      toast({
        title: "Error",
        description: "Failed to delete session. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold">Privacy & Data</h1>
        </div>

        {/* Private Mode Banner */}
        {settings.privateMode && (
          <Alert className="bg-destructive/10 border-destructive">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-destructive font-medium">
              Private Mode is active. No logs or metrics are being saved.
            </AlertDescription>
          </Alert>
        )}

        {/* Private Mode */}
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-1">Private Mode</h2>
              <p className="text-sm text-muted-foreground">
                Ephemeral coaching with no logs or metrics
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="private-mode" className="text-base">
                  Enable Private Mode
                </Label>
                <p className="text-sm text-muted-foreground">
                  Sessions will not be saved, logged, or included in analytics
                </p>
              </div>
              <Switch
                id="private-mode"
                checked={settings.privateMode}
                onCheckedChange={(checked) => updateSettings({ privateMode: checked })}
                disabled={isLoading}
              />
            </div>

            {settings.privateMode && (
              <Alert>
                <EyeOff className="h-4 w-4" />
                <AlertDescription>
                  While Private Mode is active, you won't see session history, analytics, or
                  improvements over time. This mode is ideal for sensitive conversations.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </Card>

        {/* Redaction Settings */}
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-1">Redaction</h2>
              <p className="text-sm text-muted-foreground">
                Automatically mask names and emails before saving
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="redaction" className="text-base">
                  Enable Redaction
                </Label>
                <p className="text-sm text-muted-foreground">
                  Names and email addresses will be masked in transcripts
                </p>
              </div>
              <Switch
                id="redaction"
                checked={settings.redact}
                onCheckedChange={(checked) => updateSettings({ redact: checked })}
                disabled={isLoading}
              />
            </div>

            <Separator />

            {/* Redaction Preview */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold">Preview</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Original</Label>
                  <Card className="p-3 bg-muted/50">
                    <p className="text-sm">{previewText}</p>
                  </Card>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    {settings.redact ? "Redacted" : "Not Redacted"}
                  </Label>
                  <Card className="p-3 bg-muted/50">
                    <p className="text-sm">{redactText(previewText)}</p>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Data Lifecycle */}
        {!settings.privateMode && (
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold mb-1">Data Lifecycle</h2>
                <p className="text-sm text-muted-foreground">
                  Manage retention and deletion of your session data
                </p>
              </div>

              <div className="space-y-3">
                {mockSessions.map((session) => (
                  <Card key={session.id} className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <h3 className="font-semibold">{session.title}</h3>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            Created {new Date(session.createdAt).toLocaleDateString()}
                          </Badge>
                          <Badge
                            variant={session.daysRemaining < 10 ? "destructive" : "secondary"}
                            className="text-xs"
                          >
                            Deletes in {session.daysRemaining} days
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteSession(session.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete now
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              <Alert>
                <AlertDescription className="text-xs">
                  Session data is automatically deleted after 30 days. You can delete individual
                  sessions manually at any time.
                </AlertDescription>
              </Alert>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Settings;
