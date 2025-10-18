import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Users,
  MessageSquare,
  TrendingUp,
  Wand2,
  FileText,
  Timer,
  BookOpen,
  Dumbbell,
  Settings as SettingsIcon,
  BarChart,
  Zap,
} from "lucide-react";

interface CommandAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  keywords?: string[];
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const commands: CommandAction[] = [
    {
      id: "rewrite-boss",
      label: "Rewrite for Boss",
      icon: Users,
      keywords: ["boss", "manager", "rewrite", "audience"],
      action: () => {
        navigate("/session?audience=boss");
        setOpen(false);
      },
    },
    {
      id: "rewrite-peer",
      label: "Rewrite for Peer",
      icon: Users,
      keywords: ["peer", "colleague", "rewrite", "audience"],
      action: () => {
        navigate("/session?audience=peer");
        setOpen(false);
      },
    },
    {
      id: "rewrite-report",
      label: "Rewrite for Report",
      icon: Users,
      keywords: ["report", "direct report", "rewrite", "audience"],
      action: () => {
        navigate("/session?audience=report");
        setOpen(false);
      },
    },
    {
      id: "rewrite-exec",
      label: "Rewrite for Executive",
      icon: Users,
      keywords: ["executive", "exec", "c-level", "rewrite", "audience"],
      action: () => {
        navigate("/session?audience=exec");
        setOpen(false);
      },
    },
    {
      id: "rewrite-vendor",
      label: "Rewrite for Vendor",
      icon: Users,
      keywords: ["vendor", "external", "rewrite", "audience"],
      action: () => {
        navigate("/session?audience=vendor");
        setOpen(false);
      },
    },
    {
      id: "pushback-scope",
      label: "Draft pushback on scope",
      icon: MessageSquare,
      keywords: ["pushback", "scope", "feedback", "no"],
      action: () => {
        navigate("/session?theme=feedback&context=scope");
        setOpen(false);
      },
    },
    {
      id: "ask-tradeoff",
      label: "Ask for tradeoff",
      icon: TrendingUp,
      keywords: ["tradeoff", "influence", "negotiate"],
      action: () => {
        navigate("/session?theme=influence&context=tradeoff");
        setOpen(false);
      },
    },
    {
      id: "summarize-soften",
      label: "Summarize and soften",
      icon: Wand2,
      keywords: ["summarize", "soften", "gentle", "transform"],
      action: () => {
        // This would transform current text - for now navigate to session
        navigate("/session?transform=soften");
        setOpen(false);
      },
    },
    {
      id: "shorten",
      label: "Shorten to 120 words",
      icon: FileText,
      keywords: ["shorten", "brief", "concise", "120"],
      action: () => {
        navigate("/session?transform=shorten");
        setOpen(false);
      },
    },
    {
      id: "warmup",
      label: "Start 60-sec warm-up",
      icon: Timer,
      keywords: ["warmup", "warm-up", "practice", "60"],
      action: () => {
        navigate("/session?mode=warmup");
        setOpen(false);
      },
    },
    {
      id: "winbook",
      label: "Open Winbook",
      icon: BookOpen,
      keywords: ["winbook", "playbook", "wins"],
      action: () => {
        navigate("/winbook");
        setOpen(false);
      },
    },
    {
      id: "micro-drill",
      label: "New Micro-drill",
      icon: Dumbbell,
      keywords: ["drill", "micro", "practice", "exercise"],
      action: () => {
        navigate("/session?mode=drill");
        setOpen(false);
      },
    },
    {
      id: "pulse",
      label: "Nightly Pulse",
      icon: Zap,
      keywords: ["pulse", "nightly", "reflection"],
      action: () => {
        navigate("/pulse");
        setOpen(false);
      },
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: BarChart,
      keywords: ["analytics", "metrics", "stats", "data"],
      action: () => {
        navigate("/analytics");
        setOpen(false);
      },
    },
    {
      id: "settings",
      label: "Privacy & Settings",
      icon: SettingsIcon,
      keywords: ["settings", "privacy", "preferences", "redaction"],
      action: () => {
        navigate("/settings");
        setOpen(false);
      },
    },
  ];

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Rewrite for Audience">
          {commands.slice(0, 5).map((cmd) => (
            <CommandItem
              key={cmd.id}
              onSelect={cmd.action}
              className="cursor-pointer"
            >
              <cmd.icon className="mr-2 h-4 w-4" />
              <span>{cmd.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Quick Actions">
          {commands.slice(5, 10).map((cmd) => (
            <CommandItem
              key={cmd.id}
              onSelect={cmd.action}
              className="cursor-pointer"
            >
              <cmd.icon className="mr-2 h-4 w-4" />
              <span>{cmd.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Navigation">
          {commands.slice(10).map((cmd) => (
            <CommandItem
              key={cmd.id}
              onSelect={cmd.action}
              className="cursor-pointer"
            >
              <cmd.icon className="mr-2 h-4 w-4" />
              <span>{cmd.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
