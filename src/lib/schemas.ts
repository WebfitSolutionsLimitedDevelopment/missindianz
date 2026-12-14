import { z } from 'zod';

const text = (min: number, max: number, msg = 'Please fill this in') => z.string().trim().min(min, msg).max(max, `Please keep this under ${max} characters`);

export const applicationSchema = z.object({
  applicationId: z.string().uuid(),
  fullName: text(2, 120, 'Please enter your full name'),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address').max(200),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,20}$/, 'Please enter a valid phone number'),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Please enter your date of birth'),
  city: text(2, 80, 'Which city do you live in?'),
  accomplishments: text(30, 3000, 'Please share a little more (at least 30 characters)'),
  goals: text(30, 3000, 'Please share a little more (at least 30 characters)'),
  motivation: text(30, 3000, 'Please share a little more (at least 30 characters)'),
  socialLinks: z.string().trim().max(600).optional().default(''),
  heardAbout: z.string().trim().max(120).optional().default(''),
  photoPaths: z.array(z.string().max(300)).length(3, 'Please upload three photographs'),
  declEligibility: z.literal(true, { message: 'Please confirm you meet the eligibility criteria' }),
  declResidency: z.literal(true, { message: 'Please confirm you live in New Zealand' }),
  declTerms: z.literal(true, { message: 'Please accept the terms and privacy policy' }),
  website: z.string().max(0).optional().default(''), // honeypot
  startedAt: z.number(),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;

export const enquirySchema = z.object({
  kind: z.enum(['contact', 'sponsorship', 'volunteer', 'fashion-forward', 'nomination']),
  name: text(2, 120, 'Please enter your name'),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address').max(200),
  phone: z.string().trim().max(30).optional().default(''),
  organisation: z.string().trim().max(160).optional().default(''),
  message: text(10, 4000, 'Please write a short message'),
  website: z.string().max(0).optional().default(''),
  startedAt: z.number(),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export function ageOn(dob: string, on = new Date()) {
  const d = new Date(dob + 'T00:00:00Z');
  let age = on.getUTCFullYear() - d.getUTCFullYear();
  const m = on.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && on.getUTCDate() < d.getUTCDate())) age--;
  return age;
}
