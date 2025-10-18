import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PolicyIssue, PolicyLevel, POLICY_LEVEL_CONFIG } from "@/utils/policyLint";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, XCircle, Zap } from "lucide-react";

interface PolicyPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  level: PolicyLevel;
  issues: PolicyIssue[];
  onFix: (issueId: string) => void;
}

const SEVERITY_CONFIG = {
  low: {
    label: "Low",
    color: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  medium: {
    label: "Medium",
    color: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  high: {
    label: "High",
    color: "bg-red-500/10 text-red-700 dark:text-red-300",
  },
};

export function PolicyPanel({ open, onOpenChange, level, issues, onFix }: PolicyPanelProps) {
  const config = POLICY_LEVEL_CONFIG[level];

  const LevelIcon = {
    clear: CheckCircle2,
    review: AlertCircle,
    fix: XCircle,
  }[level];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <LevelIcon className={cn("h-5 w-5", {
              "text-green-600": level === "clear",
              "text-amber-600": level === "review",
              "text-red-600": level === "fix",
            })} />
            Policy Check
          </SheetTitle>
          <SheetDescription>
            {level === "clear" && "Your draft looks good!"}
            {level === "review" && "Some suggestions for improvement"}
            {level === "fix" && "Please review these issues"}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-6">
          <div className="space-y-6 pr-4">
            {/* Status Card */}
            <Alert className={cn("border", config.color)}>
              <AlertDescription className="flex items-center gap-2">
                <span className="text-lg">{config.icon}</span>
                <div>
                  <p className="font-medium">{config.label}</p>
                  <p className="text-sm">
                    {issues.length === 0
                      ? "No policy issues detected"
                      : `${issues.length} ${issues.length === 1 ? "issue" : "issues"} found`}
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            {/* Issues List */}
            {issues.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Issues</h3>
                {issues.map((issue, index) => (
                  <Card key={issue.id} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <CardTitle className="text-base">{issue.label}</CardTitle>
                          <Badge
                            variant="secondary"
                            className={cn("mt-2 text-xs", SEVERITY_CONFIG[issue.severity].color)}
                          >
                            {SEVERITY_CONFIG[issue.severity].label} Priority
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>

                    {issue.suggestion && (
                      <CardContent className="space-y-3">
                        <CardDescription>{issue.suggestion}</CardDescription>

                        <Button
                          size="sm"
                          onClick={() => {
                            onFix(issue.id);
                          }}
                          className="w-full"
                        >
                          <Zap className="h-4 w-4 mr-2" />
                          Fix automatically
                        </Button>
                      </CardContent>
                    )}

                    {!issue.suggestion && (
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Please review and adjust manually
                        </p>
                      </CardContent>
                    )}

                    {index < issues.length - 1 && <Separator />}
                  </Card>
                ))}
              </div>
            )}

            {/* Clear State Message */}
            {issues.length === 0 && (
              <Card className="p-8 text-center bg-green-500/5 border-green-500/20">
                <CheckCircle2 className="h-12 w-12 mx-auto text-green-600 mb-3" />
                <h3 className="font-semibold mb-2">All Clear!</h3>
                <p className="text-sm text-muted-foreground">
                  Your draft follows all policy guidelines
                </p>
              </Card>
            )}

            {/* Info */}
            <div className="pt-4 border-t">
              <p className="text-xs text-muted-foreground">
                Policy checks include: inclusive language, tone guidelines, and compliance standards.
              </p>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
