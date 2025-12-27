import { geminiAi } from "../config/ai.config.js";
import client from "../config/qdrant.config.js";

export interface Document {
    id: number | string;
    content: string;
    url?: string;
}

async function embedAndStore(doc: Document, collectionName: string) {
  const result = await geminiAi.models.embedContent({
    model: 'text-embedding-004',
    contents: [{ parts: [{ text: doc.content }] }],
  });

  if(!result.embeddings?.length || !result.embeddings[0].values) return;

  const vector = result.embeddings[0].values;

  await client.upsert(collectionName, {
    wait: true,
    points: [
      {
        id: doc.id,
        vector: vector,
        payload: {
          text: doc.content,
          url: doc.url || '',
        }
      }
    ]
  });

  console.log(`Stored point ${doc.id}`);
}

export async function searchSimilar(query: string, collectionName: string, url: string, limit: number = 5) {
  const result = await geminiAi.models.embedContent({
    model: 'text-embedding-004',
    contents: [{ parts: [{ text: query }] }],
  });

  if(!result.embeddings?.length || !result.embeddings[0].values) return [];

  const queryVector = result.embeddings[0].values;

  let searchResult;
  try {
    searchResult = await client.search(collectionName, {
      vector: queryVector,
      limit: limit,
      filter: {
        must: [
          {
            key: 'url',
            match: {
              value: url
            }
          }
        ]
      }
    });
  } catch (error) {
    searchResult = await client.search(collectionName, {
      vector: queryVector,
      limit: limit,
    });
  }

  return searchResult.map(item => ({
    id: item.id,
    score: item.score,
    text: item.payload?.text as string || '',
  }));
}

export default embedAndStore;