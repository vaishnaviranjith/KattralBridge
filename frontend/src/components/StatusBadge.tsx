import { AlertTriangle, CheckCircle2, Sparkles, WifiOff } from 'lucide-react';
import type { AIStatusCode } from '../types/learning';

export function StatusBadge({
  status,
  title,
}: {
  status: AIStatusCode;
  title?: string;
}) {
  const config: Record<AIStatusCode, { label: string; Icon: typeof Sparkles }> = {
    connected: { label: 'AI Connected', Icon: CheckCircle2 },
    demo_mode: { label: 'Demo Mode', Icon: Sparkles },
    not_configured: { label: 'AI Not Configured', Icon: AlertTriangle },
    temporarily_unavailable: { label: 'Backend Unavailable', Icon: WifiOff },
  };

  const { label, Icon } = config[status];

  return (
    <span
      className={`kb-status-badge kb-status-${status}`}
      title={title ?? label}
      aria-label={`AI service status: ${label}`}
    >
      <Icon size={14} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
