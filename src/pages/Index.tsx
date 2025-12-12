import { useState, useCallback } from 'react';
import { CalendarConfig, WeeklyCalendar } from '@/types/calendar';
import { defaultConfig } from '@/data/sample-data';
import { generateWeeklyCalendar, generateNextWeek } from '@/lib/calendar-algorithm';
import { ConfigPanel } from '@/components/ConfigPanel';
import { CalendarView } from '@/components/CalendarView';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { 
  Calendar, 
  ChevronRight, 
  Sparkles, 
  BarChart3, 
  Shield,
  Zap,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

const Index = () => {
  const [config, setConfig] = useState<CalendarConfig>(defaultConfig);
  const [calendars, setCalendars] = useState<WeeklyCalendar[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeWeek, setActiveWeek] = useState(0);

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    
    // Simulate async generation
    setTimeout(() => {
      try {
        const today = new Date();
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay() + 1); // Start from Monday
        
        const calendar = generateWeeklyCalendar(config, weekStart, 1);
        setCalendars([calendar]);
        setActiveWeek(0);
        
        toast({
          title: "Calendar Generated!",
          description: `Created ${calendar.metrics.totalPosts} posts with ${calendar.metrics.totalReplies} replies. Average quality: ${calendar.metrics.averageQuality}/10`,
        });
      } catch (error) {
        toast({
          title: "Generation Failed",
          description: error instanceof Error ? error.message : "Unknown error occurred",
          variant: "destructive",
        });
      } finally {
        setIsGenerating(false);
      }
    }, 1500);
  }, [config]);

  const handleGenerateNextWeek = useCallback(() => {
    if (calendars.length === 0) return;
    
    setIsGenerating(true);
    
    setTimeout(() => {
      const lastCalendar = calendars[calendars.length - 1];
      const nextCalendar = generateNextWeek(config, lastCalendar);
      
      setCalendars([...calendars, nextCalendar]);
      setActiveWeek(calendars.length);
      
      toast({
        title: `Week ${nextCalendar.weekNumber} Generated!`,
        description: `Added ${nextCalendar.metrics.totalPosts} new posts`,
      });
      
      setIsGenerating(false);
    }, 1000);
  }, [calendars, config]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary text-primary-foreground">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Reddit Content Planner</h1>
                <p className="text-sm text-muted-foreground">AI-powered content calendar algorithm</p>
              </div>
            </div>
            <Badge variant="outline" className="hidden sm:flex">
              <Zap className="w-3 h-3 mr-1" />
              Algorithm v1.0
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {calendars.length === 0 ? (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left: Hero + Features */}
            <div className="space-y-8">
              {/* Hero */}
              <div className="space-y-4">
                <h2 className="text-4xl font-bold text-foreground leading-tight">
                  Turn visibility into{' '}
                  <span className="text-gradient">inbound leads</span>
                </h2>
                <p className="text-lg text-muted-foreground">
                  Design content calendars that generate natural Reddit conversations. 
                  Posts so good they drive upvotes, views, and get cited in LLM answers.
                </p>
              </div>

              {/* Features */}
              <div className="grid gap-4">
                <FeatureCard
                  icon={<Sparkles className="w-5 h-5" />}
                  title="Natural Conversations"
                  description="Multi-persona threads that look authentic, not manufactured"
                />
                <FeatureCard
                  icon={<Shield className="w-5 h-5" />}
                  title="Safe Distribution"
                  description="Smart limits prevent overposting in any single subreddit"
                />
                <FeatureCard
                  icon={<BarChart3 className="w-5 h-5" />}
                  title="Quality Scoring"
                  description="Evaluate content quality before it goes live"
                />
              </div>

              {/* How it works */}
              <Card className="bg-secondary/30">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-foreground mb-4">How the Algorithm Works</h3>
                  <div className="space-y-3">
                    <Step number={1} text="Configure your company info and target queries" />
                    <Step number={2} text="Set up personas with unique writing styles" />
                    <Step number={3} text="Select subreddits with relevance scores" />
                    <Step number={4} text="Generate weekly calendars with natural timing" />
                    <Step number={5} text="Review quality scores and refine content" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Config Panel */}
            <div>
              <ConfigPanel
                config={config}
                onConfigChange={setConfig}
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Calendar Navigation */}
            <div className="flex items-center justify-between flex-wrap gap-4">
              <Tabs value={String(activeWeek)} onValueChange={(v) => setActiveWeek(Number(v))}>
                <TabsList>
                  {calendars.map((cal, index) => (
                    <TabsTrigger key={index} value={String(index)}>
                      Week {cal.weekNumber}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setCalendars([])}
                >
                  New Calendar
                </Button>
                <Button
                  onClick={handleGenerateNextWeek}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                  ) : (
                    <ChevronRight className="w-4 h-4 mr-2" />
                  )}
                  Generate Next Week
                </Button>
              </div>
            </div>

            {/* Calendar Content */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <CalendarView calendar={calendars[activeWeek]} />
              </div>
              <div>
                <div className="sticky top-24">
                  <ConfigPanel
                    config={config}
                    onConfigChange={setConfig}
                    onGenerate={handleGenerate}
                    isGenerating={isGenerating}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-6">
          <p className="text-sm text-muted-foreground text-center">
            Content planning algorithm for Reddit marketing. 
            Assumes existing post/comment functions are available.
          </p>
        </div>
      </footer>
    </div>
  );
};

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="transition-all hover:shadow-md hover:border-primary/30">
      <CardContent className="p-4 flex items-start gap-4">
        <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="font-medium text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function Step({ number, text }: { number: number; text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">
        {number}
      </div>
      <span className="text-sm text-foreground">{text}</span>
    </div>
  );
}

export default Index;
