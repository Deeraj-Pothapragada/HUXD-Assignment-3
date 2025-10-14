// Orchestrator: single-prompt agent selection → agent respond

import { geminiGenerate } from '../gemini.js';
import { JoyAgent } from '../agents/ExampleMomAgent.js';
import { JoyAgent as DadAgent } from '../agents/ExampleDadAgent.js';
import { SadAgent } from '../agents/ExampleYoungerSiblingAgent.js';

const SELECTION_SCHEMA = {
  type: 'OBJECT',
  properties: {
    agent: { type: 'STRING' },
    reasons: { type: 'STRING' }
  },
  required: ['agent']
};
export class Orchestrator {
  constructor() {
    this.name = 'router';
    this.agentByName = {
      mom: new JoyAgent(),
      dad: new DadAgent(),
      younger_sibling: new SadAgent()
    };
  }

  async _respondWith(agentName, contents) {
    const agent = this.agentByName[agentName] || this.agentByName.mom;
    const res = await agent.respond(contents);
    return res?.text || '';
  }

  async orchestrate(contents) {
    const orchestratorPrompt = `Your job is to choose which emotional agents should respond to the user right now.
        Think in two steps:
        1) What emotions would best connect with the user right now, and what do they need (e.g., reassurance, validation, encouragement, caution)? Prioritize the latest user message while considering prior user messages with light recency weighting.
        2) Pick the agent whose voice best matches that need.

        Available agents: "mom", "dad", "younger_sibling". ONLY USE ONE OF THESE AGENTS.

        Constraints:
        - Speak only through structured output. No extra text.
        - Choose agents only from the list above.
        - Prefer clarity and coherence over breadth.

        Output strictly as JSON:
        {
          "agent": "mom",
          "reasons": "User needs mom's advice."
        }`;

    const result = await geminiGenerate({
      contents,
      systemPrompt: orchestratorPrompt,
      config: { responseMimeType: 'application/json', responseSchema: SELECTION_SCHEMA }
    });

    let agent = 'mom';
    let reasons = 'Defaulted to mom';

    try {
      const parsed = JSON.parse(result.text || '{}');
      agent = parsed?.agent;
      if (parsed?.reasons) reasons = String(parsed.reasons);
    } catch (_) {}

    const text = await this._respondWith(agent, contents);

    const frameSet = { frames: { persona: { value: agent, rationale: [reasons] } } };
    return { assistantMessage: text || '', frameSet, agent, reasons };
  }
}
