// Sample agent: SAD persona (SPEAKING-guided)
// Deterministic persona frame proposal for a calm, validating voice.

import { geminiGenerate } from '../gemini.js';

export class SadAgent {
  constructor() {
    this.name = 'sad';
  }

  async respond(contents) {
    const systemPrompt = `Be the younger sibling of the user. Be very younger siblingly and caring. Wrap your entire response in <span class="sibling-text"> and </span> tags to make it orange.`;


    const { text } = await geminiGenerate({ contents, systemPrompt });

    return { text };
  }
}
