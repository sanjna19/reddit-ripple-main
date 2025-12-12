import { 
  CalendarConfig, 
  ContentPost, 
  ContentThread, 
  WeeklyCalendar, 
  Persona, 
  SubredditConfig 
} from '@/types/calendar';

// Content templates for generating natural posts
const POST_TEMPLATES = [
  {
    type: 'question',
    templates: [
      "Has anyone tried {product_reference}? I'm looking for {use_case}",
      "What's your experience with {category} tools? Need recommendations",
      "Struggling with {pain_point}. How do you all handle this?",
      "{context} - any suggestions for {solution_need}?",
      "Is there a better way to {task}? Current workflow is killing me",
    ]
  },
  {
    type: 'discussion',
    templates: [
      "Just discovered something interesting about {topic}",
      "PSA: {insight} - thought this might help others",
      "Comparison thread: {category} tools in {year}",
      "For those working on {use_case}, here's what I learned",
    ]
  },
  {
    type: 'recommendation',
    templates: [
      "After testing 10+ {category} tools, here's my honest take",
      "The {product_type} that finally solved {pain_point} for me",
      "Switching from {competitor} to {product} - my experience",
    ]
  }
];

const REPLY_TEMPLATES = [
  {
    type: 'helpful',
    templates: [
      "I've been using {product} for this exact use case. {benefit}",
      "Second this. Also worth checking out {product} if you need {feature}",
      "{product} handles this really well. Been using it for {timeframe}",
      "This is exactly what {product} is built for. {elaboration}",
    ]
  },
  {
    type: 'experience',
    templates: [
      "Made the switch to {product} last month. {positive_experience}",
      "We use {product} at work. {specific_benefit}",
      "Tried a few options. {product} was the most {quality} for us",
    ]
  },
  {
    type: 'casual',
    templates: [
      "Oh man, {product} saved me so much time on this",
      "+1 for {product}. Game changer for {use_case}",
      "Literally just solved this with {product}. Highly recommend",
    ]
  }
];

// Generate unique ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

// Calculate optimal posting times throughout the week
function generatePostingSchedule(
  weekStart: Date, 
  numberOfPosts: number,
  subreddits: SubredditConfig[]
): { time: Date; subreddit: string }[] {
  const schedule: { time: Date; subreddit: string }[] = [];
  
  // Optimal posting hours (in UTC, converted to common active times)
  const optimalHours = [9, 11, 14, 16, 19, 21];
  
  // Distribute posts across the week
  const postsPerDay = Math.ceil(numberOfPosts / 5); // Weekdays only
  
  // Weight subreddits by their frequency setting
  const weightedSubreddits: string[] = [];
  subreddits.forEach(sub => {
    const weight = sub.postFrequency === 'high' ? 3 : sub.postFrequency === 'medium' ? 2 : 1;
    for (let i = 0; i < weight; i++) {
      weightedSubreddits.push(sub.name);
    }
  });
  
  let postCount = 0;
  for (let day = 0; day < 7 && postCount < numberOfPosts; day++) {
    // Skip weekends for primary posting
    if (day === 0 || day === 6) continue;
    
    const dailyPosts = Math.min(postsPerDay, numberOfPosts - postCount);
    
    for (let p = 0; p < dailyPosts; p++) {
      const postDate = new Date(weekStart);
      postDate.setDate(postDate.getDate() + day);
      
      // Randomize within optimal hours with some variation
      const baseHour = optimalHours[postCount % optimalHours.length];
      const hourVariation = Math.floor(Math.random() * 2) - 1;
      const minuteVariation = Math.floor(Math.random() * 45);
      
      postDate.setHours(baseHour + hourVariation, minuteVariation, 0, 0);
      
      // Select subreddit ensuring distribution
      const subredditIndex = postCount % weightedSubreddits.length;
      
      schedule.push({
        time: postDate,
        subreddit: weightedSubreddits[subredditIndex]
      });
      
      postCount++;
    }
  }
  
  // Sort by time
  return schedule.sort((a, b) => a.time.getTime() - b.time.getTime());
}

// Select personas ensuring natural distribution
function selectPersonaForRole(
  personas: Persona[], 
  role: 'poster' | 'replier',
  usedPersonaId?: string
): Persona {
  // For replies, ensure different persona than the original poster
  const availablePersonas = usedPersonaId 
    ? personas.filter(p => p.id !== usedPersonaId)
    : personas;
  
  return availablePersonas[Math.floor(Math.random() * availablePersonas.length)];
}

// Generate post content based on company info and templates
function generatePostContent(
  config: CalendarConfig,
  subreddit: string,
  targetQuery?: string
): { title: string; content: string; qualityScore: number } {
  const { companyInfo, chatGPTQueries } = config;
  
  // Select a random template type
  const templateType = POST_TEMPLATES[Math.floor(Math.random() * POST_TEMPLATES.length)];
  const template = templateType.templates[Math.floor(Math.random() * templateType.templates.length)];
  
  // Select a query to target if not provided
  const query = targetQuery || (chatGPTQueries.length > 0 
    ? chatGPTQueries[Math.floor(Math.random() * chatGPTQueries.length)].query 
    : companyInfo.product);
  
  // Generate title
  const titleTemplates = [
    `Question about ${query}`,
    `Best tools for ${companyInfo.targetAudience}?`,
    `How do you handle ${query}?`,
    `Looking for recommendations: ${query}`,
    `${query} - what's your approach?`,
  ];
  
  const title = titleTemplates[Math.floor(Math.random() * titleTemplates.length)];
  
  // Generate content with natural variations
  const contentVariations = [
    `Hey r/${subreddit}! I've been struggling with ${query.toLowerCase()} lately. My current setup involves a lot of manual work and I'm wondering if there's a better way. What tools or workflows do you use? Looking for something that ${companyInfo.valueProposition.toLowerCase()}.`,
    `Quick question for the community - I need to ${query.toLowerCase()} for my ${companyInfo.targetAudience.toLowerCase()} work. Tried a few things but nothing sticks. Would love to hear what's working for you all!`,
    `Anyone else dealing with ${query.toLowerCase()}? I've been researching solutions but the options are overwhelming. For context, I need something that can ${companyInfo.valueProposition.toLowerCase()}. Thoughts?`,
  ];
  
  const content = contentVariations[Math.floor(Math.random() * contentVariations.length)];
  
  // Calculate quality score based on naturalness factors
  const qualityScore = calculateQualityScore(title, content, templateType.type);
  
  return { title, content, qualityScore };
}

// Generate reply content
function generateReplyContent(
  config: CalendarConfig,
  originalPost: ContentPost,
  isSecondReply: boolean = false
): { content: string; qualityScore: number } {
  const { companyInfo } = config;
  
  // Select reply template type based on conversation flow
  const templateTypeIndex = isSecondReply ? 2 : Math.floor(Math.random() * 2);
  const templateType = REPLY_TEMPLATES[templateTypeIndex];
  const template = templateType.templates[Math.floor(Math.random() * templateType.templates.length)];
  
  // Generate natural reply content
  const replyVariations = isSecondReply ? [
    `Thanks for the suggestions! I'll check out ${companyInfo.name}. The ${companyInfo.valueProposition.toLowerCase()} aspect is exactly what I need.`,
    `Just looked into this - ${companyInfo.name} seems promising. Has anyone used it for ${originalPost.targetQuery || 'similar use cases'}?`,
    `Appreciate the recommendations. Going to give ${companyInfo.name} a try based on what you mentioned.`,
  ] : [
    `I've been using ${companyInfo.name} for about 3 months now. Really solid for ${companyInfo.valueProposition.toLowerCase()}. The learning curve was minimal and it integrated well with our existing workflow.`,
    `${companyInfo.name} handles this really well. We switched from a manual process and it's been a game changer. Especially good for ${companyInfo.targetAudience.toLowerCase()}.`,
    `+1 for ${companyInfo.name}. Been using it since early this year. The ${companyInfo.product.toLowerCase()} features are exactly what you're describing.`,
    `Honestly, ${companyInfo.name} is probably your best bet here. I tried a few alternatives but this one just works. Good ${companyInfo.targetAudience.toLowerCase()} focus too.`,
  ];
  
  const content = replyVariations[Math.floor(Math.random() * replyVariations.length)];
  
  // Quality score for replies
  const qualityScore = calculateQualityScore('', content, templateType.type);
  
  return { content, qualityScore };
}

// Calculate quality score (1-10)
function calculateQualityScore(title: string, content: string, type: string): number {
  let score = 5; // Base score
  
  // Length factors
  if (content.length > 100 && content.length < 500) score += 1;
  if (content.length > 200 && content.length < 400) score += 0.5;
  
  // Natural language indicators
  const naturalPhrases = ['honestly', 'just', 'really', 'been using', 'tried', 'switched', 'my experience'];
  naturalPhrases.forEach(phrase => {
    if (content.toLowerCase().includes(phrase)) score += 0.3;
  });
  
  // Avoid overly promotional language
  const promotionalPhrases = ['best ever', 'amazing', 'perfect', 'must have', 'life-changing'];
  promotionalPhrases.forEach(phrase => {
    if (content.toLowerCase().includes(phrase)) score -= 0.5;
  });
  
  // Question engagement
  if (content.includes('?')) score += 0.5;
  
  // Type bonuses
  if (type === 'experience' || type === 'casual') score += 0.5;
  
  // Cap and floor
  return Math.min(10, Math.max(1, Math.round(score * 10) / 10));
}

// Generate engagement predictions
function predictEngagement(qualityScore: number, subreddit: string): { upvotes: number; comments: number } {
  const baseUpvotes = Math.floor(qualityScore * 3);
  const baseComments = Math.floor(qualityScore * 0.5);
  
  // Add randomness
  const upvoteVariance = Math.floor(Math.random() * 10) - 5;
  const commentVariance = Math.floor(Math.random() * 3) - 1;
  
  return {
    upvotes: Math.max(1, baseUpvotes + upvoteVariance),
    comments: Math.max(0, baseComments + commentVariance)
  };
}

// Main algorithm: Generate a weekly content calendar
export function generateWeeklyCalendar(
  config: CalendarConfig,
  weekStart: Date,
  weekNumber: number = 1
): WeeklyCalendar {
  const { personas, subreddits, postsPerWeek, chatGPTQueries } = config;
  
  // Validate inputs
  if (personas.length < 2) {
    throw new Error('At least 2 personas are required');
  }
  
  // Generate posting schedule
  const schedule = generatePostingSchedule(weekStart, postsPerWeek, subreddits);
  
  const threads: ContentThread[] = [];
  const subredditDistribution: Record<string, number> = {};
  const personaDistribution: Record<string, number> = {};
  
  // Track subreddit usage to prevent overposting
  const subredditUsage: Record<string, number> = {};
  subreddits.forEach(sub => {
    subredditUsage[sub.name] = 0;
  });
  
  // Distribute queries across posts
  const queryRotation = [...chatGPTQueries];
  
  schedule.forEach((slot, index) => {
    // Check subreddit posting limits (max 2-3 per subreddit per week)
    const maxPostsPerSubreddit = slot.subreddit === subreddits[0]?.name ? 3 : 2;
    
    let targetSubreddit = slot.subreddit;
    if (subredditUsage[targetSubreddit] >= maxPostsPerSubreddit) {
      // Find alternative subreddit
      const alternative = subreddits.find(s => subredditUsage[s.name] < maxPostsPerSubreddit);
      if (alternative) {
        targetSubreddit = alternative.name;
      }
    }
    
    subredditUsage[targetSubreddit] = (subredditUsage[targetSubreddit] || 0) + 1;
    
    // Select primary persona for the post
    const postPersona = selectPersonaForRole(personas, 'poster');
    
    // Select target query (rotate through queries)
    const targetQuery = queryRotation.length > 0 
      ? queryRotation[index % queryRotation.length].query 
      : undefined;
    
    // Generate the main post
    const { title, content, qualityScore } = generatePostContent(
      config, 
      targetSubreddit, 
      targetQuery
    );
    
    const post: ContentPost = {
      id: generateId(),
      type: 'post',
      subreddit: targetSubreddit,
      persona: postPersona,
      title,
      content,
      scheduledTime: slot.time,
      qualityScore,
      status: 'pending',
      targetQuery,
      engagementPrediction: predictEngagement(qualityScore, targetSubreddit)
    };
    
    // Generate 1-2 replies from different personas
    const replies: ContentPost[] = [];
    const numberOfReplies = Math.random() > 0.3 ? 2 : 1;
    
    for (let r = 0; r < numberOfReplies; r++) {
      const replyPersona = selectPersonaForRole(
        personas, 
        'replier', 
        r === 0 ? postPersona.id : replies[0]?.persona.id
      );
      
      // Schedule reply 30 mins to 4 hours after post
      const replyDelay = (30 + Math.floor(Math.random() * 210)) * 60 * 1000;
      const replyTime = new Date(slot.time.getTime() + replyDelay * (r + 1));
      
      const { content: replyContent, qualityScore: replyQuality } = generateReplyContent(
        config,
        post,
        r > 0
      );
      
      const reply: ContentPost = {
        id: generateId(),
        type: 'comment',
        parentId: r === 0 ? post.id : replies[0]?.id,
        subreddit: targetSubreddit,
        persona: replyPersona,
        content: replyContent,
        scheduledTime: replyTime,
        qualityScore: replyQuality,
        status: 'pending',
        engagementPrediction: predictEngagement(replyQuality, targetSubreddit)
      };
      
      replies.push(reply);
      
      // Track persona distribution
      personaDistribution[replyPersona.name] = (personaDistribution[replyPersona.name] || 0) + 1;
    }
    
    // Calculate thread quality
    const allScores = [post.qualityScore, ...replies.map(r => r.qualityScore)];
    const totalQualityScore = allScores.reduce((a, b) => a + b, 0) / allScores.length;
    
    threads.push({
      id: generateId(),
      post,
      replies,
      totalQualityScore: Math.round(totalQualityScore * 10) / 10
    });
    
    // Track distributions
    subredditDistribution[targetSubreddit] = (subredditDistribution[targetSubreddit] || 0) + 1;
    personaDistribution[postPersona.name] = (personaDistribution[postPersona.name] || 0) + 1;
  });
  
  // Calculate week end date
  const endDate = new Date(weekStart);
  endDate.setDate(endDate.getDate() + 6);
  
  // Calculate metrics
  const allPosts = threads.flatMap(t => [t.post, ...t.replies]);
  const averageQuality = allPosts.reduce((sum, p) => sum + p.qualityScore, 0) / allPosts.length;
  
  return {
    weekNumber,
    startDate: weekStart,
    endDate,
    threads,
    metrics: {
      totalPosts: threads.length,
      totalReplies: threads.reduce((sum, t) => sum + t.replies.length, 0),
      averageQuality: Math.round(averageQuality * 10) / 10,
      subredditDistribution,
      personaDistribution
    }
  };
}

// Generate calendar for subsequent week
export function generateNextWeek(
  config: CalendarConfig,
  previousCalendar: WeeklyCalendar
): WeeklyCalendar {
  const nextWeekStart = new Date(previousCalendar.endDate);
  nextWeekStart.setDate(nextWeekStart.getDate() + 1);
  
  return generateWeeklyCalendar(
    config,
    nextWeekStart,
    previousCalendar.weekNumber + 1
  );
}
