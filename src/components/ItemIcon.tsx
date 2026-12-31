import {
  Blocks,
  Braces,
  Briefcase,
  Code2,
  Gamepad2,
  Layers,
  MessageSquare,
  Moon,
  Mountain,
  Palette,
  Puzzle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Terminal,
  Timer,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StoreGlyphProps {
  name: string;
  className?: string;
  strokeWidth?: number;
}

export function StoreGlyph({
  name,
  className,
  strokeWidth = 2,
}: StoreGlyphProps) {
  switch (name) {
    case "Blocks":
      return <Blocks className={className} strokeWidth={strokeWidth} />;
    case "Braces":
      return <Braces className={className} strokeWidth={strokeWidth} />;
    case "Briefcase":
      return <Briefcase className={className} strokeWidth={strokeWidth} />;
    case "Code2":
      return <Code2 className={className} strokeWidth={strokeWidth} />;
    case "Gamepad2":
      return <Gamepad2 className={className} strokeWidth={strokeWidth} />;
    case "Layers":
      return <Layers className={className} strokeWidth={strokeWidth} />;
    case "MessageSquare":
      return <MessageSquare className={className} strokeWidth={strokeWidth} />;
    case "Moon":
      return <Moon className={className} strokeWidth={strokeWidth} />;
    case "Mountain":
      return <Mountain className={className} strokeWidth={strokeWidth} />;
    case "Palette":
      return <Palette className={className} strokeWidth={strokeWidth} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} strokeWidth={strokeWidth} />;
    case "ShoppingBag":
      return <ShoppingBag className={className} strokeWidth={strokeWidth} />;
    case "Sparkles":
      return <Sparkles className={className} strokeWidth={strokeWidth} />;
    case "Terminal":
      return <Terminal className={className} strokeWidth={strokeWidth} />;
    case "Timer":
      return <Timer className={className} strokeWidth={strokeWidth} />;
    case "Zap":
      return <Zap className={className} strokeWidth={strokeWidth} />;
    default:
      return <Puzzle className={className} strokeWidth={strokeWidth} />;
  }
}

interface ItemIconProps {
  iconName: string;
  iconBg: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ItemIcon({
  iconName,
  iconBg,
  size = "md",
  className,
}: ItemIconProps) {
  const sizeClasses = {
    sm: "w-10 h-10 rounded-xl",
    md: "w-12 h-12 rounded-2xl",
    lg: "w-20 h-20 rounded-[22px]",
  }[size];

  const iconSizes = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-10 h-10",
  }[size];

  return (
    <div
      style={{ background: iconBg }}
      className={cn(
        "shrink-0 flex items-center justify-center text-white shadow-sm ring-1 ring-black/10",
        sizeClasses,
        className
      )}
    >
      <StoreGlyph
        name={iconName}
        className={cn(iconSizes, "drop-shadow-xs")}
        strokeWidth={2.1}
      />
    </div>
  );
}
