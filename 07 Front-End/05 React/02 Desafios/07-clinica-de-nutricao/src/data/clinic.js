import { clinicContent } from './clinicContent';
import { clinicContentSchema } from './clinicSchema';

const parsedClinicContent = clinicContentSchema.safeParse(clinicContent);

if (!parsedClinicContent.success) {
  throw new Error(
    `Invalid clinic content schema: ${JSON.stringify(parsedClinicContent.error.format())}`,
  );
}

const assertUniqueBy = (items, getKey, contextLabel) => {
  const seen = new Set();

  items.forEach((item) => {
    const key = getKey(item);
    if (seen.has(key)) {
      throw new Error(`Invalid clinic content: duplicate ${contextLabel} "${key}".`);
    }
    seen.add(key);
  });
};

const validateClinicConsistency = (content) => {
  assertUniqueBy(content.navigation, (item) => item.href, 'navigation href');
  assertUniqueBy(content.hero.stats, (item) => item.label, 'hero stat label');
  assertUniqueBy(content.services.items, (item) => item.title, 'service title');
  assertUniqueBy(content.contactForm.goalOptions, (item) => item.value, 'goal option value');
};

validateClinicConsistency(parsedClinicContent.data);

export const clinic = Object.freeze(parsedClinicContent.data);
