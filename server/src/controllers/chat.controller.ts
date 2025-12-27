import { Request, Response } from "express";
import embedAndStore, { Document, searchSimilar } from "../utils/indexed.js";
import initializeStore, { getCollectionName } from "../utils/create-collection.js";
import { crawlWebsite } from "../utils/crawler.js";
import { openAi } from "../config/ai.config.js";
import {v4} from 'uuid';

export const scrapeUrl = async (req: Request, res: Response) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ message: 'URL is required' });
    }

    const collectionName = getCollectionName(url);
    await initializeStore(collectionName);

    const pages = await crawlWebsite(url, 50);
    const baseUrl = new URL(url).origin;

    for (const page of pages) {
      if (page.text.trim().length > 0) {
        const doc: Document = {
          id: v4(),
          content: page.text,
          url: baseUrl,
        };
        await embedAndStore(doc, collectionName);
      }
    }

    res.json({ 
      success: true, 
      message: `Scraped and stored ${pages.length} pages`,
      pagesCount: pages.length
    });
  } catch (error: any) {
    console.error("Scrape failed:", error);
    res.status(500).json({ message: error.message || 'Failed to scrape URL' });
  }
};

export const chatMessage = async (req: Request, res: Response) => {
  try {
    const { message, conversation = [], url } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    if (!url) {
      return res.status(400).json({ message: 'URL is required' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const collectionName = getCollectionName(url);
    const baseUrl = new URL(url).origin;
    
    const similarDocs = await searchSimilar(message, collectionName, baseUrl, 5);
    const context = similarDocs.map(doc => doc.text).join('\n\n');

    let contextMessage = '';
    if (context) {
      contextMessage = `Use ONLY the following context from the current webpage to answer the question. Do not use any information outside of this context.\n\nContext:\n${context}\n\n`;
    } else {
      contextMessage = `I don't have any context from the current webpage. Please answer based on the conversation history only.`;
    }

    const userMessageWithContext = `${contextMessage}Question: ${message}`;

    const messages: any[] = [
      ...conversation.map((msg: any) => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      })),
      { role: 'user', content: userMessageWithContext }
    ];

    const stream = await openAi.chat.completions.create({
      model: 'gemini-2.5-flash',
      messages: messages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: [DONE]\n\n`);
    res.end();
  } catch (error: any) {
    console.error("Chat failed:", error);
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'text/event-stream');
    }
    res.write(`data: ${JSON.stringify({ error: error.message || 'Failed to process message' })}\n\n`);
    res.end();
  }
};