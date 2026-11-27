import React from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Building2,
  CalendarDays,
  ClipboardCheck,
  Clock,
  Compass,
  Cpu,
  CreditCard,
  FileText,
  FileUp,
  FolderOpen,
  GitBranch,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  Network,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Timer,
  Users,
  WifiOff,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  Compass,
  KeyRound,
  SlidersHorizontal,
  Cpu,
  LayoutDashboard,
  BookOpen,
  FolderOpen,
  FileUp,
  FileText,
  BrainCircuit,
  ClipboardCheck,
  ListChecks,
  Award,
  Layers,
  GitBranch,
  WifiOff,
  Activity,
  Settings,
  Network,
  CalendarDays,
  ShieldCheck,
  Clock,
  BarChart3,
  Timer,
  Users,
  Store,
  GraduationCap,
  Building2,
  CreditCard,
  LifeBuoy,
};

export function ScreenIcon({
  name,
  className = 'w-4 h-4 shrink-0',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Compass;
  return <Icon className={className} aria-hidden={true} />;
}
