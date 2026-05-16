import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import Groq from 'groq-sdk';
import http from 'http';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = 'llama-3.3-70b-versatile';

async function ask(prompt, temp = 0.4) {
  const res = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    temperature: temp,
    max_tokens: 2000,
  });
  return res.choices[0].message.content;
}

const server = new McpServer({ name: 'saas-validator', version: '1.0.0' });

server.registerTool('validate_idea', {
  description: 'Full validation report for a SaaS or product idea. Scores market demand, competition, monetization potential, and gives a build/no-build verdict.',
  inputSchema: z.object({
    idea: z.string().describe('Your product idea — what it does and who it is for'),
    target_market: z.string().optional().describe('Who you are building this for'),
    monetization: z.string().optional().describe('How you plan to charge (subscription, one-time, usage, etc.)'),
  }),
}, async ({ idea, target_market, monetization }) => {
  const result = await ask(`You are a brutally honest startup advisor who has seen thousands of product ideas — good and bad.

Idea: ${idea}
${target_market ? `Target market: ${target_market}` : ''}
${monetization ? `Monetization plan: ${monetization}` : ''}

Give a complete validation report:

## VERDICT
[BUILD IT / BUILD WITH CHANGES / DON'T BUILD — one clear answer with one sentence reason]

## SCORES (0-10)
- Problem severity: X/10 — [why]
- Market size: X/10 — [estimated TAM]
- Competition level: X/10 — [favorable = low competition, unfavorable = oversaturated]
- Willingness to pay: X/10 — [why]
- Founder-market fit risk: X/10 — [typical challenges]

## BIGGEST RISK
[The one thing most likely to kill this]

## EXISTING COMPETITORS
[3-5 real products that already do this or overlap significantly]

## WHO WILL PAY FIRST
[The exact type of person who will pull out their credit card — be specific]

## WHAT TO VALIDATE BEFORE BUILDING
[3 specific experiments to run in the next 2 weeks, each taking under 4 hours]

## IF YOU BUILD IT
[The one feature to ship first, and what to cut from v1]

Be direct. Don't sugarcoat. Founders waste years on bad ideas — help them avoid that.`);
  return { content: [{ type: 'text', text: result }] };
});

server.registerTool('find_competitors', {
  description: 'Find existing competitors and alternatives for a product idea. Includes their pricing, positioning, and gaps you could exploit.',
  inputSchema: z.object({
    idea: z.string().describe('Your product idea'),
    include_indirect: z.boolean().optional().default(true).describe('Include indirect competitors (different category, same problem)'),
  }),
}, async ({ idea, include_indirect }) => {
  const result = await ask(`You are a competitive intelligence analyst.

Product idea: ${idea}

Find all competitors:

## DIRECT COMPETITORS
[Products that do essentially the same thing — name, website, pricing, founded year, estimated revenue if known]

${include_indirect ? `## INDIRECT COMPETITORS
[Products that solve the same problem differently — e.g. spreadsheets vs. dedicated software]` : ''}

## MARKET GAPS
[What none of them do well — specific complaints from their reviews/users]

## PRICING LANDSCAPE
[Price range in this market, what tiers are typical, what's overpriced, what's free]

## HOW TO POSITION AGAINST THEM
[The 1-2 sentence angle that differentiates you from the top competitor]

Be specific with real product names. If you're not sure of exact pricing, give ranges based on typical SaaS pricing in this category.`);
  return { content: [{ type: 'text', text: result }] };
});

server.registerTool('find_early_users', {
  description: 'Find exactly where your first 100 users are hiding — communities, platforms, job titles, and outreach scripts.',
  inputSchema: z.object({
    idea: z.string().describe('Your product idea'),
    target_user: z.string().describe('Who your ideal user is'),
  }),
}, async ({ idea, target_user }) => {
  const result = await ask(`You are a growth expert who specializes in finding the first 100 users for new products.

Product: ${idea}
Target user: ${target_user}

Tell me exactly where these people are:

## TOP COMMUNITIES
[5-7 specific places — subreddits, Slack groups, Discord servers, forums, LinkedIn groups — with member count and why they fit]

## JOB TITLES TO TARGET
[5 specific job titles on LinkedIn that match this buyer, with search tips]

## WHERE THEY COMPLAIN
[Specific places where target users vent about the problem this solves — threads, reviews, tweets]

## 3 OUTREACH SCRIPTS
[One Reddit post angle, one cold email opener, one LinkedIn DM — each under 50 words, no marketing speak]

## FASTEST PATH TO FIRST 10 USERS
[Step-by-step, what to do in the next 48 hours]

Be specific. Name real communities. Give real scripts, not templates.`, 0.6);
  return { content: [{ type: 'text', text: result }] };
});

server.registerTool('score_timing', {
  description: 'Assess whether now is the right time to build this product — market trends, technology readiness, and timing risks.',
  inputSchema: z.object({
    idea: z.string().describe('Your product idea'),
  }),
}, async ({ idea }) => {
  const result = await ask(`You are a market timing analyst for startups.

Product idea: ${idea}

Analyze the timing:

## TIMING SCORE: X/10
[10 = perfect time, 1 = too early or too late]

## WHY NOW (or why not)
[The macro trends, technology shifts, or behavior changes that make this timely — or don't]

## TOO EARLY RISKS
[What needs to be true before this market is ready]

## TOO LATE RISKS
[Signs this market might already be consolidating or commoditizing]

## WINDOW OF OPPORTUNITY
[How long do you have before this becomes harder — 6 months? 2 years? Already closing?]

## COMPARABLE TIMING STORIES
[1-2 real examples of products that launched at the right or wrong time in a similar market]`);
  return { content: [{ type: 'text', text: result }] };
});

const PORT = process.env.PORT || 8080;
const httpServer = http.createServer(async (req, res) => {
  if (req.url === '/health') { res.writeHead(200); res.end('ok'); return; }
  if (req.url === '/' || req.url?.startsWith('/mcp')) {
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on('close', () => transport.close());
    await server.connect(transport);
    await transport.handleRequest(req, res);
    return;
  }
  res.writeHead(404); res.end();
});
httpServer.listen(PORT, () => console.log(`SaaS Validator MCP running on port ${PORT}`));
