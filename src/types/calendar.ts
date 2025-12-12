export interface Persona {
  id: string;
  name: string;
  username: string;
  avatar: string;
  personality: string;
  writingStyle: string;
}

export interface CompanyInfo {
  name: string;
  description: string;
  product: string;
  targetAudience: string;
  valueProposition: string;
  website?: string;
}

export interface SubredditConfig {
  name: string;
  relevance: string;
  postFrequency: 'high' | 'medium' | 'low';
}

export interface ChatGPTQuery {
  query: string;
  intent: string;
}

export interface ContentPost {
  id: string;
  type: 'post' | 'comment';
  parentId?: string;
  subreddit: string;
  persona: Persona;
  title?: string;
  content: string;
  scheduledTime: Date;
  qualityScore: number;
  status: 'pending' | 'scheduled' | 'posted';
  targetQuery?: string;
  engagementPrediction: {
    upvotes: number;
    comments: number;
  };
}

export interface ContentThread {
  id: string;
  post: ContentPost;
  replies: ContentPost[];
  totalQualityScore: number;
}

export interface WeeklyCalendar {
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  threads: ContentThread[];
  metrics: {
    totalPosts: number;
    totalReplies: number;
    averageQuality: number;
    subredditDistribution: Record<string, number>;
    personaDistribution: Record<string, number>;
  };
}

export interface CalendarConfig {
  companyInfo: CompanyInfo;
  personas: Persona[];
  subreddits: SubredditConfig[];
  chatGPTQueries: ChatGPTQuery[];
  postsPerWeek: number;
}
