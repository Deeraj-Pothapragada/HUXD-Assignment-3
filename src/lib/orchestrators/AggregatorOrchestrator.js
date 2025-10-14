// Orchestrator: single-prompt agent selection → agent respond

import { geminiGenerate } from '../gemini.js';
import { JoyAgent as MomAgent } from '../agents/ExampleMomAgent.js';
import { JoyAgent as DadAgent } from '../agents/ExampleDadAgent.js';
import { SadAgent as YoungerSiblingAgent } from '../agents/ExampleYoungerSiblingAgent.js';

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
    this.name = 'aggregator';
    this.agentByName = {
      mom: new MomAgent(),
      dad: new DadAgent(),
      younger_sibling: new YoungerSiblingAgent()
    };
  }

  async _respondWith(agentName, contents) {
    const agent = this.agentByName[agentName] || this.agentByName.mom;
    const res = await agent.respond(contents);
    return res?.text || '';
  }

  async orchestrate(contents) {
    // Get responses from all three agents
    const [momResponse, dadResponse, siblingResponse] = await Promise.all([
      this._respondWith('mom', contents),
      this._respondWith('dad', contents),
      this._respondWith('younger_sibling', contents)
    ]);

    // Aggregate all responses into one coherent message
    const aggregationPrompt = `You are combining responses from three family members (mom, dad, younger sibling) into one coherent response to the user.

    Mom's response: "${momResponse}"
    Dad's response: "${dadResponse}"
    Younger sibling's response: "${siblingResponse}"

    Create a single, cohesive response that incorporates the best insights and perspectives from all three family members. Make it feel like a unified family response rather than separate individual responses.

    Guidelines:
    - Synthesize the different perspectives into one flowing response
    - Maintain the caring, supportive family tone
    - Include the most helpful advice from each member
    - Make it feel natural and conversational
    - Don't just concatenate - truly blend the responses`;

    const aggregatedResponse = await geminiGenerate({
      contents: [{ role: 'user', parts: [{ text: aggregationPrompt }] }],
      systemPrompt: 'You are a family counselor helping to synthesize responses from family members into one coherent, supportive message.'
    });

    const frameSet = {
      frames: {
        persona: {
          value: 'family_aggregated',
          rationale: ['Combined responses from mom, dad, and younger sibling']
        }
      }
    };

    return {
      assistantMessage: aggregatedResponse.text || '',
      frameSet,
      agent: 'family_aggregated',
      reasons: 'Aggregated responses from all family members'
    };
  }
}
