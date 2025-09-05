const axios = require('axios');

// Hugging Face API client
class AIClient {
  constructor() {
    this.apiKey = process.env.HF_API_KEY;
    this.baseURL = 'https://api-inference.huggingface.co/models';
  }

  async callModel(model, inputs) {
    try {
      const response = await axios.post(
        `${this.baseURL}/${model}`,
        { inputs },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error calling AI model:', error);
      throw new Error('Failed to get response from AI model');
    }
  }

  async solveMathProblem(question) {
    try {
      // Using a model for math reasoning
      const response = await this.callModel('deepseek-ai/deepseek-coder-6.7b-base', question);
      return response[0]?.generated_text || 'Maaf, saya tidak dapat menjawab pertanyaan ini.';
    } catch (error) {
      console.error('Error solving math problem:', error);
      return 'Maaf, terjadi kesalahan saat memproses pertanyaan matematika Anda.';
    }
  }

  async generateTeachingMaterial(topic) {
    try {
      // Using a general instruction model for teaching material
      const prompt = `Buatkan materi pembelajaran singkat tentang ${topic} dan 5 pertanyaan pilihan ganda terkait topik tersebut.`;
      const response = await this.callModel('mistralai/Mistral-7B-Instruct-v0.2', prompt);
      return response[0]?.generated_text || 'Maaf, saya tidak dapat membuat materi pembelajaran untuk topik ini.';
    } catch (error) {
      console.error('Error generating teaching material:', error);
      return 'Maaf, terjadi kesalahan saat membuat materi pembelajaran.';
    }
  }

  async generateChatResponse(message) {
    try {
      // Using a conversational model
      const response = await this.callModel('mistralai/Mistral-7B-Instruct-v0.2', message);
      return response[0]?.generated_text || 'Maaf, saya tidak dapat merespons pesan Anda saat ini.';
    } catch (error) {
      console.error('Error generating chat response:', error);
      return 'Maaf, terjadi kesalahan saat memproses pesan Anda.';
    }
  }
}

module.exports = new AIClient();