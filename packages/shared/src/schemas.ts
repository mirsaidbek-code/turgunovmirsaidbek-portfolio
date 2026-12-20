import { z } from 'zod';

export const localizedTextSchema = z.object({
  uz: z.string().trim().default(''),
  ru: z.string().trim().optional().default(''),
  en: z.string().trim().optional().default(''),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(100),
  contact: z.string().trim().min(3).max(120),
  subject: z.string().trim().max(150).optional().default(''),
  body: z.string().trim().min(5).max(2000),
  website: z.string().max(100).optional().default(''), // Honeypot field
});

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(60),
  password: z.string().min(1).max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

export const reorderSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      sortOrder: z.number().int().min(0),
    }),
  ),
});

export const SECTION_KEYS = [
  'hero',
  'technologies',
  'experience',
  'projects',
  'services',
  'contact',
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];
