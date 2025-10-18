import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { POLICY_LEVEL_CONFIG, PolicyLevel } from "@/utils/policyLint";
import { cn } from "@/lib/utils";
import { Shield } from "lucide-react";

interface PolicyBadgeProps {
  level: PolicyLevel;
  issueCount?: number;
  onClick: () => void;
}

export function PolicyBadge({ level, issueCount = 0, onClick }: PolicyBadgeProps) {
  const config = POLICY_LEVEL_CONFIG[level];

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className={cn(
        "h-7 gap-1.5 font-medium border transition-colors",
        config.color
      )}
    >
      <Shield className="h-3.5 w-3.5" />
      <span>{config.label}</span>
      {issueCount > 0 && level !== "clear" && (
        <Badge variant="secondary" className="h-4 px-1 text-xs ml-1">
          {issueCount}
        </Badge>
      )}
    </Button>
  );
}
