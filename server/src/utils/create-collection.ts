import client from "../config/qdrant.config.js";
import crypto from "crypto";

export function getCollectionName(url: string): string {
  const hash = crypto.createHash('sha256').update(url).digest('hex').substring(0, 16);
  return `url_${hash}`;
}

async function initializeStore(collectionName: string) {
  const collections = await client.getCollections();
  const exists = collections.collections.some(c => c.name === collectionName);

  if (!exists) {
    await client.createCollection(collectionName, {
      vectors: {
        size: 768, 
        distance: 'Cosine'
      }
    });
    console.log(`Collection ${collectionName} created.`);
  }
}

export default initializeStore;