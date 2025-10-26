import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function askGPT4o(prompt) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a smart medical assistant that gives structured and accurate replies for doctors.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('GPT-4o Error:', error.message);
    return '⚠️ AI Error: Something went wrong.';
  }
}