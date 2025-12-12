import { CalendarConfig, Persona, SubredditConfig, ChatGPTQuery, CompanyInfo } from '@/types/calendar';

export const sampleCompanyInfo: CompanyInfo = {
  name: 'SlideForge',
  description: 'AI-powered presentation builder that transforms rough ideas into polished slides in minutes',
  product: 'AI Presentation Builder',
  targetAudience: 'Marketing teams, consultants, and startup founders',
  valueProposition: 'Create professional presentations 10x faster with AI that understands your brand',
  website: 'https://slideforge.ai'
};

export const samplePersonas: Persona[] = [
  {
    id: 'persona-1',
    name: 'Alex Chen',
    username: 'alexc_marketing',
    avatar: '👨‍💻',
    personality: 'Curious professional, always looking for productivity tools',
    writingStyle: 'Casual but professional, asks thoughtful questions'
  },
  {
    id: 'persona-2',
    name: 'Sarah Martinez',
    username: 'sarah_creates',
    avatar: '👩‍🎨',
    personality: 'Creative consultant who values efficiency',
    writingStyle: 'Enthusiastic, shares personal experiences, uses emojis sparingly'
  },
  {
    id: 'persona-3',
    name: 'Jordan Lee',
    username: 'jlee_founder',
    avatar: '🚀',
    personality: 'Startup founder, time-conscious, ROI-focused',
    writingStyle: 'Direct, to the point, appreciates data and results'
  },
  {
    id: 'persona-4',
    name: 'Taylor Brooks',
    username: 'tbrooks_pm',
    avatar: '📊',
    personality: 'Project manager who loves organized workflows',
    writingStyle: 'Methodical, provides structured feedback, helpful'
  }
];

export const sampleSubreddits: SubredditConfig[] = [
  {
    name: 'Entrepreneur',
    relevance: 'Startup founders needing pitch decks and investor presentations',
    postFrequency: 'high'
  },
  {
    name: 'marketing',
    relevance: 'Marketing professionals creating campaign presentations',
    postFrequency: 'high'
  },
  {
    name: 'consulting',
    relevance: 'Consultants building client deliverables',
    postFrequency: 'medium'
  },
  {
    name: 'productivity',
    relevance: 'Productivity enthusiasts looking for better tools',
    postFrequency: 'medium'
  },
  {
    name: 'startups',
    relevance: 'Early-stage companies needing presentation tools',
    postFrequency: 'low'
  }
];

export const sampleChatGPTQueries: ChatGPTQuery[] = [
  {
    query: 'best AI presentation tools',
    intent: 'Discovery - users looking for AI-powered presentation solutions'
  },
  {
    query: 'how to make presentations faster',
    intent: 'Pain point - users frustrated with slow presentation creation'
  },
  {
    query: 'alternatives to PowerPoint',
    intent: 'Comparison shopping - users exploring options'
  },
  {
    query: 'pitch deck templates for startups',
    intent: 'Specific need - startup founders preparing for fundraising'
  },
  {
    query: 'AI tools for marketing teams',
    intent: 'Category exploration - marketing teams evaluating AI stack'
  }
];

export const defaultConfig: CalendarConfig = {
  companyInfo: sampleCompanyInfo,
  personas: samplePersonas,
  subreddits: sampleSubreddits,
  chatGPTQueries: sampleChatGPTQueries,
  postsPerWeek: 5
};
