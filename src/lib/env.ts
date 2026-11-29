import { z } from 'zod';

const ServerEnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(8080),
  GROQ_API_KEY: z.string().trim().optional().default(''),
  GROQ_API_BASE_URL: z.url().trim().default('https://api.groq.com/openai/v1'),
  GROQ_EXTRACT_MODEL: z.string().trim().min(1).default('qwen/qwen3.8-27b'),
  GROQ_WHISPER_MODEL: z.string().trim().min(1).default('whisper-large-v3'),
  GROQ_EXTRACT_SYSTEM_PROMPT: z.string().trim().optional().default(''),
  WHISPER_PROMPT_HI: z.string().trim().optional().default(''),
  WHISPER_PROMPT_EN: z.string().trim().optional().default(''),
  GEMINI_API_KEY: z.string().trim().optional().default(''),
  GEMINI_API_BASE_URL: z.url().trim().default('https://generativelanguage.googleapis.com/v1beta'),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-2.5-flash'),
  ALLOWED_ORIGIN: z.string().trim().optional().default(''),
});

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

export function parseServerEnv(raw: Record<string, string | undefined>): ServerEnv {
  return ServerEnvSchema.parse(raw);
}
