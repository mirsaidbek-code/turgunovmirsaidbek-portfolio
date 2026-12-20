'use client';

import {
  Atom,
  Bot,
  Briefcase,
  Code,
  Container,
  Cpu,
  Database,
  FileCode2,
  Github,
  Globe,
  Instagram,
  Layers,
  Layout,
  Link as LinkIcon,
  Linkedin,
  Mail,
  Palette,
  Phone,
  Send,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  globe: Globe,
  atom: Atom,
  'file-code-2': FileCode2,
  server: Server,
  database: Database,
  palette: Palette,
  layers: Layers,
  container: Container,
  code: Code,
  layout: Layout,
  bot: Bot,
  'shield-check': ShieldCheck,
  send: Send,
  instagram: Instagram,
  linkedin: Linkedin,
  phone: Phone,
  github: Github,
  mail: Mail,
  link: LinkIcon,
  briefcase: Briefcase,
  cpu: Cpu,
  smartphone: Smartphone,
  sparkles: Sparkles,
  terminal: Terminal,
  wrench: Wrench,
};

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP);

export function IconRenderer({
  name,
  className = 'w-5 h-5',
}: {
  name?: string | null;
  className?: string;
}) {
  const key = (name || 'code').toLowerCase().trim();
  const Icon = ICON_MAP[key] || Code;
  return <Icon className={className} aria-hidden="true" />;
}
