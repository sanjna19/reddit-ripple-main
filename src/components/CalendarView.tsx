import { WeeklyCalendar } from '@/types/calendar';
import { ContentCard } from './ContentCard';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { format } from 'date-fns';
import { Calendar, TrendingUp, Users, MessageSquare, BarChart3 } from 'lucide-react';

interface CalendarViewProps {
  calendar: WeeklyCalendar;
}

export function CalendarView({ calendar }: CalendarViewProps) {
  const { threads, metrics, weekNumber, startDate, endDate } = calendar;

  // Group threads by day
  const threadsByDay = threads.reduce((acc, thread) => {
    const day = format(new Date(thread.post.scheduledTime), 'yyyy-MM-dd');
    if (!acc[day]) acc[day] = [];
    acc[day].push(thread);
    return acc;
  }, {} as Record<string, typeof threads>);

  return (
    <div className="space-y-6">
      {/* Week Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Calendar className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Week {weekNumber}</h2>
            <p className="text-sm text-muted-foreground">
              {format(new Date(startDate), 'MMM d')} - {format(new Date(endDate), 'MMM d, yyyy')}
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<MessageSquare className="w-4 h-4" />}
          label="Posts"
          value={metrics.totalPosts}
        />
        <MetricCard
          icon={<Users className="w-4 h-4" />}
          label="Replies"
          value={metrics.totalReplies}
        />
        <MetricCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="Avg Quality"
          value={`${metrics.averageQuality}/10`}
          highlight={metrics.averageQuality >= 7}
        />
        <MetricCard
          icon={<BarChart3 className="w-4 h-4" />}
          label="Subreddits"
          value={Object.keys(metrics.subredditDistribution).length}
        />
      </div>

      {/* Distribution Badges */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Subreddits:</span>
          {Object.entries(metrics.subredditDistribution).map(([sub, count]) => (
            <Badge key={sub} variant="outline" className="text-xs">
              r/{sub} ({count})
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Personas:</span>
          {Object.entries(metrics.personaDistribution).map(([persona, count]) => (
            <Badge key={persona} variant="persona" className="text-xs">
              {persona} ({count})
            </Badge>
          ))}
        </div>
      </div>

      {/* Content Timeline */}
      <div className="space-y-6">
        {Object.entries(threadsByDay)
          .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
          .map(([day, dayThreads]) => (
            <div key={day} className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                {format(new Date(day), 'EEEE, MMMM d')}
              </h3>
              <div className="grid gap-4">
                {dayThreads.map((thread) => (
                  <ContentCard key={thread.id} thread={thread} />
                ))}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

function MetricCard({ 
  icon, 
  label, 
  value, 
  highlight = false 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <Card className={highlight ? 'border-primary/50 bg-primary/5' : ''}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${highlight ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}`}>
            {icon}
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
