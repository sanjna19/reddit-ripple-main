import { ContentPost, ContentThread } from '@/types/calendar';
import { PersonaAvatar } from './PersonaAvatar';
import { QualityBadge, Badge } from './ui/badge';
import { Card, CardContent, CardHeader } from './ui/card';
import { ArrowUp, MessageSquare, Clock, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { format } from 'date-fns';

interface ContentCardProps {
  thread: ContentThread;
  className?: string;
}

export function ContentCard({ thread, className }: ContentCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { post, replies } = thread;

  return (
    <Card className={cn('overflow-hidden transition-all duration-200 hover:shadow-lg', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <PersonaAvatar persona={post.persona} size="md" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">{post.persona.name}</span>
                <Badge variant="reddit" className="text-xs">
                  r/{post.subreddit}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                <Clock className="w-3 h-3" />
                <span>{format(new Date(post.scheduledTime), 'EEE, MMM d · h:mm a')}</span>
              </div>
            </div>
          </div>
          <QualityBadge score={thread.totalQualityScore} />
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Main Post */}
        <div className="space-y-2">
          {post.title && (
            <h4 className="font-semibold text-foreground">{post.title}</h4>
          )}
          <p className="text-sm text-muted-foreground leading-relaxed">
            {post.content}
          </p>
        </div>
        
        {/* Engagement Predictions */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <ArrowUp className="w-3.5 h-3.5" />
            <span>~{post.engagementPrediction.upvotes} upvotes</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>~{post.engagementPrediction.comments + replies.length} comments</span>
          </div>
          {post.targetQuery && (
            <Badge variant="outline" className="text-xs">
              Target: "{post.targetQuery}"
            </Badge>
          )}
        </div>
        
        {/* Replies Toggle */}
        {replies.length > 0 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            <span>{replies.length} planned {replies.length === 1 ? 'reply' : 'replies'}</span>
          </button>
        )}
        
        {/* Replies */}
        {isExpanded && (
          <div className="space-y-3 pl-4 border-l-2 border-border animate-fade-in">
            {replies.map((reply, index) => (
              <ReplyCard key={reply.id} reply={reply} isNested={index > 0} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ReplyCard({ reply, isNested }: { reply: ContentPost; isNested: boolean }) {
  return (
    <div className={cn('space-y-2 py-2', isNested && 'pl-4 border-l border-border/50')}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PersonaAvatar persona={reply.persona} size="sm" />
          <span className="text-sm font-medium text-foreground">{reply.persona.name}</span>
          <span className="text-xs text-muted-foreground">
            +{Math.round((new Date(reply.scheduledTime).getTime() - Date.now()) / 60000)} mins
          </span>
        </div>
        <QualityBadge score={reply.qualityScore} className="text-xs" />
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {reply.content}
      </p>
    </div>
  );
}
