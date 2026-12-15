import { z } from 'zod';

const nonEmptyString = z.string().trim().min(1);
const anchorHref = z.string().regex(/^#[a-z0-9-]+$/i, {
  message: 'Navigation href must be an in-page anchor.',
});

const navItemSchema = z.object({
  label: nonEmptyString,
  href: anchorHref,
});

const statSchema = z.object({
  label: nonEmptyString,
  icon: z.enum(['evidence', 'calendar', 'team']),
});

const pillarSchema = z.object({
  title: nonEmptyString,
  description: nonEmptyString,
});

const serviceItemSchema = z.object({
  title: nonEmptyString,
  description: nonEmptyString,
  chips: z.array(nonEmptyString).min(1),
  icon: z.enum([
    'assessment',
    'metabolic-health',
    'sports',
    'women-health',
    'clinical-care',
    'plant-based',
  ]),
});

const professionalImageSchema = z.object({
  src: z.string().regex(/^\/[a-zA-Z0-9\-_/]+\.(jpg|jpeg|png|webp)$/i),
  alt: nonEmptyString,
});

const professionalSchema = z.object({
  name: nonEmptyString,
  specialty: nonEmptyString,
  bio: nonEmptyString,
  image: professionalImageSchema,
});

const testimonialSchema = z.object({
  name: nonEmptyString,
  quote: nonEmptyString,
});

const contactFieldSchema = z.object({
  label: nonEmptyString,
  placeholder: nonEmptyString,
  autoComplete: nonEmptyString.optional(),
});

const goalOptionSchema = z.object({
  value: nonEmptyString,
  label: nonEmptyString,
});

const socialLinksSchema = z.object({
  instagram: z.string().url(),
  facebook: z.string().url(),
  linkedin: z.string().url(),
});

export const clinicContentSchema = z.object({
  site: z.object({
    name: nonEmptyString,
    shortName: nonEmptyString,
    location: nonEmptyString,
    address: nonEmptyString,
    mapsUrl: z.string().url(),
    phoneDisplay: nonEmptyString,
    phoneHref: z.string().regex(/^tel:/),
    email: z.string().email(),
    emailHref: z.string().regex(/^mailto:/),
    whatsapp: z.object({
      number: z.string().regex(/^\d+$/),
      baseUrl: z.string().url(),
    }),
    socials: socialLinksSchema,
  }),
  seo: z.object({
    title: nonEmptyString,
    description: nonEmptyString,
    canonicalUrl: z.string().url(),
    ogImage: z.string().url(),
    twitterHandle: nonEmptyString,
  }),
  navigation: z.array(navItemSchema).min(1),
  hero: z.object({
    eyebrow: nonEmptyString,
    title: nonEmptyString,
    lead: nonEmptyString,
    primaryCta: nonEmptyString,
    secondaryCta: nonEmptyString,
    stats: z.array(statSchema).min(1),
    highlight: z.object({
      eyebrow: nonEmptyString,
      title: nonEmptyString,
      description: nonEmptyString,
      items: z.array(nonEmptyString).min(1),
    }),
  }),
  about: z.object({
    eyebrow: nonEmptyString,
    title: nonEmptyString,
    subtitle: nonEmptyString,
    description: nonEmptyString,
    pillars: z.array(pillarSchema).min(1),
  }),
  services: z.object({
    eyebrow: nonEmptyString,
    title: nonEmptyString,
    subtitle: nonEmptyString,
    items: z.array(serviceItemSchema).min(1),
  }),
  professionals: z.object({
    eyebrow: nonEmptyString,
    title: nonEmptyString,
    subtitle: nonEmptyString,
    inPersonNote: nonEmptyString,
    items: z.array(professionalSchema).min(1),
  }),
  testimonials: z.object({
    eyebrow: nonEmptyString,
    title: nonEmptyString,
    subtitle: nonEmptyString,
    items: z.array(testimonialSchema).min(1),
  }),
  contact: z.object({
    eyebrow: nonEmptyString,
    title: nonEmptyString,
    subtitle: nonEmptyString,
    infoTitle: nonEmptyString,
    infoDescription: nonEmptyString,
    hoursLabel: nonEmptyString,
    hoursValue: nonEmptyString,
    phoneLabel: nonEmptyString,
    emailLabel: nonEmptyString,
    addressLabel: nonEmptyString,
    mapAriaLabel: nonEmptyString,
    whatsappButtonLabel: nonEmptyString,
    emailButtonLabel: nonEmptyString,
    onlineSupportNote: nonEmptyString,
  }),
  contactForm: z.object({
    title: nonEmptyString,
    description: nonEmptyString,
    submitLabel: nonEmptyString,
    consentLabel: nonEmptyString,
    fields: z.object({
      name: contactFieldSchema,
      email: contactFieldSchema,
      phone: contactFieldSchema,
      goal: contactFieldSchema,
      message: contactFieldSchema,
    }),
    goalOptions: z.array(goalOptionSchema).min(1),
    validation: z.object({
      nameRequired: nonEmptyString,
      nameMin: nonEmptyString,
      emailRequired: nonEmptyString,
      emailInvalid: nonEmptyString,
      phoneRequired: nonEmptyString,
      phoneInvalid: nonEmptyString,
      goalRequired: nonEmptyString,
      goalInvalid: nonEmptyString,
      messageRequired: nonEmptyString,
      messageMin: nonEmptyString,
      consentRequired: nonEmptyString,
    }),
    feedback: z.object({
      invalid: nonEmptyString,
      success: nonEmptyString,
    }),
    channelLinks: z.object({
      whatsappLabel: nonEmptyString,
      emailLabel: nonEmptyString,
    }),
    mail: z.object({
      subject: nonEmptyString,
    }),
  }),
});
