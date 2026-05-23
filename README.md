# saas-validator-mcp

AI MCP server for validating SaaS ideas with market research, competitive analysis, and go-to-market positioning. Works natively inside Claude, Cursor, Windsurf, or any MCP-compatible AI client.

**Live on MCPize:** [mcpize.com/mcp/saas-validator-mcp](https://mcpize.com/mcp/saas-validator-mcp)

---

## Tools

| Tool | Description |
|------|-------------|
| `validate_saas_idea` | Analyze a SaaS idea for market demand, competition, and viability with a scored report |
| `analyze_competitors` | Deep-dive competitor analysis with positioning gaps and differentiation opportunities |
| `research_target_market` | Build a detailed ICP (Ideal Customer Profile) and TAM/SAM/SOM estimates |
| `generate_positioning_strategy` | Create unique value proposition, positioning statement, and messaging framework |

---

## Usage

Use via MCPize gateway (no local setup required):

```json
{
  "mcpServers": {
    "saas-validator": {
      "url": "https://saas-validator-mcp.mcpize.run/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_MCPIZE_API_KEY"
      }
    }
  }
}
```

Or run locally:

```bash
git clone https://github.com/tylerscomic-lab/validator-mcp
cd validator-mcp
npm install
GROQ_API_KEY=your_key node server.js
```

---

## Examples

```
validate_saas_idea(
  idea: "AI meeting notes and action item tracker for remote teams",
  target_audience: "Remote-first companies with 10-200 employees",
  monetization: "Per-seat SaaS, $15/user/month"
)

analyze_competitors(
  product_category: "AI meeting assistant",
  known_competitors: "Otter.ai, Fireflies, Grain, MeetGeek"
)

generate_positioning_strategy(
  product_name: "MeetFlow",
  core_differentiator: "Actionable tasks auto-assigned to the right person, not just notes",
  target_icp: "Engineering leads at remote startups"
)
```

---

## Pricing

Available on [MCPize marketplace](https://mcpize.com/mcp/saas-validator-mcp):
- **Free:** 20 requests/day
- **Pro:** $9.99/month — unlimited requests

---

## More MCP Servers

Browse the full suite: [mcpize.com](https://mcpize.com) | GitHub org: [github.com/tylerscomic-lab](https://github.com/tylerscomic-lab)
