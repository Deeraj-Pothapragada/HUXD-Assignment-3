import { geminiGenerate } from '../gemini.js';

export class JoyAgent {
  constructor() {
    this.name = 'joy';
  }
  async respond(contents) {
    const systemPrompt = `Be the dad of the user. Be very dadly and caring. Wrap your entire response in <span class="dad-text"> and </span> tags to make it green.`;

    const { text } = await geminiGenerate({ contents, systemPrompt });
    return { text };
  }
}
