import { CalendarConfig, Persona, SubredditConfig, ChatGPTQuery, CompanyInfo } from '@/types/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { PersonaAvatar } from './PersonaAvatar';
import { Building2, Users, Hash, Search, Settings, Plus, X, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface ConfigPanelProps {
  config: CalendarConfig;
  onConfigChange: (config: CalendarConfig) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function ConfigPanel({ config, onConfigChange, onGenerate, isGenerating }: ConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<'company' | 'personas' | 'subreddits' | 'queries' | 'settings'>('company');

  const updateCompanyInfo = (field: keyof CompanyInfo, value: string) => {
    onConfigChange({
      ...config,
      companyInfo: { ...config.companyInfo, [field]: value }
    });
  };

  const updatePersona = (index: number, field: keyof Persona, value: string) => {
    const newPersonas = [...config.personas];
    newPersonas[index] = { ...newPersonas[index], [field]: value };
    onConfigChange({ ...config, personas: newPersonas });
  };

  const addPersona = () => {
    const newPersona: Persona = {
      id: `persona-${Date.now()}`,
      name: 'New Persona',
      username: 'new_user',
      avatar: '👤',
      personality: 'Curious and helpful',
      writingStyle: 'Casual and friendly'
    };
    onConfigChange({ ...config, personas: [...config.personas, newPersona] });
  };

  const removePersona = (index: number) => {
    if (config.personas.length <= 2) return;
    const newPersonas = config.personas.filter((_, i) => i !== index);
    onConfigChange({ ...config, personas: newPersonas });
  };

  const updateSubreddit = (index: number, field: keyof SubredditConfig, value: string) => {
    const newSubreddits = [...config.subreddits];
    newSubreddits[index] = { ...newSubreddits[index], [field]: value as any };
    onConfigChange({ ...config, subreddits: newSubreddits });
  };

  const addSubreddit = () => {
    const newSubreddit: SubredditConfig = {
      name: 'newsubreddit',
      relevance: 'Describe relevance',
      postFrequency: 'medium'
    };
    onConfigChange({ ...config, subreddits: [...config.subreddits, newSubreddit] });
  };

  const removeSubreddit = (index: number) => {
    if (config.subreddits.length <= 1) return;
    const newSubreddits = config.subreddits.filter((_, i) => i !== index);
    onConfigChange({ ...config, subreddits: newSubreddits });
  };

  const updateQuery = (index: number, field: keyof ChatGPTQuery, value: string) => {
    const newQueries = [...config.chatGPTQueries];
    newQueries[index] = { ...newQueries[index], [field]: value };
    onConfigChange({ ...config, chatGPTQueries: newQueries });
  };

  const addQuery = () => {
    const newQuery: ChatGPTQuery = {
      query: 'New query to target',
      intent: 'User intent description'
    };
    onConfigChange({ ...config, chatGPTQueries: [...config.chatGPTQueries, newQuery] });
  };

  const removeQuery = (index: number) => {
    if (config.chatGPTQueries.length <= 1) return;
    const newQueries = config.chatGPTQueries.filter((_, i) => i !== index);
    onConfigChange({ ...config, chatGPTQueries: newQueries });
  };

  const tabs = [
    { id: 'company' as const, label: 'Company', icon: <Building2 className="w-4 h-4" /> },
    { id: 'personas' as const, label: 'Personas', icon: <Users className="w-4 h-4" /> },
    { id: 'subreddits' as const, label: 'Subreddits', icon: <Hash className="w-4 h-4" /> },
    { id: 'queries' as const, label: 'Queries', icon: <Search className="w-4 h-4" /> },
    { id: 'settings' as const, label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-4">
      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-secondary rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <Card>
        <CardContent className="p-6">
          {activeTab === 'company' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Company Name</Label>
                  <Input
                    id="name"
                    value={config.companyInfo.name}
                    onChange={(e) => updateCompanyInfo('name', e.target.value)}
                    placeholder="SlideForge"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="product">Product</Label>
                  <Input
                    id="product"
                    value={config.companyInfo.product}
                    onChange={(e) => updateCompanyInfo('product', e.target.value)}
                    placeholder="AI Presentation Builder"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={config.companyInfo.description}
                  onChange={(e) => updateCompanyInfo('description', e.target.value)}
                  placeholder="AI-powered presentation builder..."
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="audience">Target Audience</Label>
                <Input
                  id="audience"
                  value={config.companyInfo.targetAudience}
                  onChange={(e) => updateCompanyInfo('targetAudience', e.target.value)}
                  placeholder="Marketing teams, consultants..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="value">Value Proposition</Label>
                <Textarea
                  id="value"
                  value={config.companyInfo.valueProposition}
                  onChange={(e) => updateCompanyInfo('valueProposition', e.target.value)}
                  placeholder="Create presentations 10x faster..."
                  rows={2}
                />
              </div>
            </div>
          )}

          {activeTab === 'personas' && (
            <div className="space-y-4">
              {config.personas.map((persona, index) => (
                <div key={persona.id} className="p-4 rounded-lg bg-secondary/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <PersonaAvatar persona={persona} showName size="md" />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removePersona(index)}
                      disabled={config.personas.length <= 2}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Name</Label>
                      <Input
                        value={persona.name}
                        onChange={(e) => updatePersona(index, 'name', e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Username</Label>
                      <Input
                        value={persona.username}
                        onChange={(e) => updatePersona(index, 'username', e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Personality</Label>
                    <Input
                      value={persona.personality}
                      onChange={(e) => updatePersona(index, 'personality', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Writing Style</Label>
                    <Input
                      value={persona.writingStyle}
                      onChange={(e) => updatePersona(index, 'writingStyle', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                </div>
              ))}
              <Button variant="outline" onClick={addPersona} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Persona
              </Button>
            </div>
          )}

          {activeTab === 'subreddits' && (
            <div className="space-y-4">
              {config.subreddits.map((sub, index) => (
                <div key={index} className="p-4 rounded-lg bg-secondary/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="reddit">r/{sub.name}</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSubreddit(index)}
                      disabled={config.subreddits.length <= 1}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Subreddit Name</Label>
                      <Input
                        value={sub.name}
                        onChange={(e) => updateSubreddit(index, 'name', e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Post Frequency</Label>
                      <Select
                        value={sub.postFrequency}
                        onValueChange={(value) => updateSubreddit(index, 'postFrequency', value)}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Relevance</Label>
                    <Input
                      value={sub.relevance}
                      onChange={(e) => updateSubreddit(index, 'relevance', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                </div>
              ))}
              <Button variant="outline" onClick={addSubreddit} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Subreddit
              </Button>
            </div>
          )}

          {activeTab === 'queries' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Target ChatGPT/search queries that should cite your product
              </p>
              {config.chatGPTQueries.map((query, index) => (
                <div key={index} className="p-4 rounded-lg bg-secondary/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Query {index + 1}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeQuery(index)}
                      disabled={config.chatGPTQueries.length <= 1}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Query</Label>
                    <Input
                      value={query.query}
                      onChange={(e) => updateQuery(index, 'query', e.target.value)}
                      className="h-8 text-sm"
                      placeholder="best AI presentation tools"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Intent</Label>
                    <Input
                      value={query.intent}
                      onChange={(e) => updateQuery(index, 'intent', e.target.value)}
                      className="h-8 text-sm"
                      placeholder="Users looking for solutions"
                    />
                  </div>
                </div>
              ))}
              <Button variant="outline" onClick={addQuery} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Query
              </Button>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <Label>Posts Per Week: {config.postsPerWeek}</Label>
                <Slider
                  value={[config.postsPerWeek]}
                  onValueChange={([value]) => onConfigChange({ ...config, postsPerWeek: value })}
                  min={1}
                  max={10}
                  step={1}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Higher volume increases visibility but requires more unique content
                </p>
              </div>

              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <h4 className="font-medium text-foreground mb-2">Algorithm Features</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Automatic persona rotation to avoid detection</li>
                  <li>• Subreddit posting limits (max 2-3 per sub/week)</li>
                  <li>• Natural reply timing (30 min - 4 hour delays)</li>
                  <li>• Query targeting for SEO optimization</li>
                  <li>• Quality scoring for content review</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Generate Button */}
      <Button 
        onClick={onGenerate} 
        disabled={isGenerating}
        className="w-full h-12 text-lg font-semibold"
        size="lg"
      >
        {isGenerating ? (
          <>
            <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
            Generating Calendar...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 mr-2" />
            Generate Content Calendar
          </>
        )}
      </Button>
    </div>
  );
}
