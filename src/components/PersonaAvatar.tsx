import { Persona } from '@/types/calendar';
import { cn } from '@/lib/utils';

interface PersonaAvatarProps {
  persona: Persona;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
  className?: string;
}

export function PersonaAvatar({ persona, size = 'md', showName = false, className }: PersonaAvatarProps) {
  const sizeClasses = {
    sm: 'w-6 h-6 text-sm',
    md: 'w-8 h-8 text-base',
    lg: 'w-12 h-12 text-xl'
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div 
        className={cn(
          'flex items-center justify-center rounded-full bg-secondary border border-border',
          sizeClasses[size]
        )}
      >
        {persona.avatar}
      </div>
      {showName && (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-foreground">{persona.name}</span>
          <span className="text-xs text-muted-foreground">u/{persona.username}</span>
        </div>
      )}
    </div>
  );
}
