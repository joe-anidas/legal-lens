import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const MODEL = 'gemini-3.8-flash';

let client: GoogleGenAI | undefined;

// Created on first use so that builds don't need credentials.
function getClient(): GoogleGenAI {
  if (client) return client;

  const { GCLOUD_PROJECT, GOOGLE_CLOUD_CLIENT_EMAIL, GOOGLE_CLOUD_PRIVATE_KEY } = process.env;
  const project = GCLOUD_PROJECT || 'claritydocs-479010';

  client = new GoogleGenAI({
    enterprise: true, // Vertex AI
    project,
    location: 'us',
    // Without explicit credentials, fall back to Application Default Credentials.
    ...(GOOGLE_CLOUD_CLIENT_EMAIL && GOOGLE_CLOUD_PRIVATE_KEY
      ? {
          googleAuthOptions: {
            projectId: project,
            credentials: {
              client_email: GOOGLE_CLOUD_CLIENT_EMAIL,
              private_key: GOOGLE_CLOUD_PRIVATE_KEY.replace(/\\n/g, '\n'),
            },
          },
        }
      : {}),
  });
  return client;
}

/** Sends a prompt to Gemini and returns its JSON reply, validated against `schema`. */
export async function generateStructured<T extends z.ZodType>(
  schema: T,
  prompt: string
): Promise<z.infer<T>> {
  const { $schema: _, ...responseJsonSchema } = z.toJSONSchema(schema);

  const response = await getClient().models.generateContent({
    model: MODEL,
    contents: prompt,
    config: { responseMimeType: 'application/json', responseJsonSchema },
  });

  if (!response.text) {
    const reason = response.promptFeedback?.blockReason ?? response.candidates?.[0]?.finishReason;
    throw new Error(`Gemini returned no text (reason: ${reason ?? 'unknown'}).`);
  }
  return schema.parse(JSON.parse(response.text));
}
