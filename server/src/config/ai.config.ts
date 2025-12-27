import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import 'dotenv/config';

const geminiAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const openAi=new OpenAI({
  apiKey:process.env.GEMINI_API_KEY,
  baseURL:'https://generativelanguage.googleapis.com/v1beta/openai'
});


export {
  geminiAi,
  openAi
};