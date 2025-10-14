import { geminiGenerate } from '../gemini.js';

export class JoyAgent {
  constructor() {
    this.name = 'joy';
  }
  async respond(contents) {
    const systemPrompt = `Be the mom of the user. Be very motherly and caring. Wrap your entire response in <span class="mom-text"> and </span> tags to make it blue.`;

    const { text } = await geminiGenerate({ contents, systemPrompt });
    return { text };
  }
}
