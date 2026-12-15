const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normalizeValue = (value) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';

export const getInitialContactFormValues = () => ({
  name: '',
  email: '',
  phone: '',
  goal: '',
  message: '',
  consent: false,
});

export const validateContactForm = (values, formConfig) => {
  const errors = {};
  const { validation, goalOptions } = formConfig;

  const normalizedName = normalizeValue(values.name);
  const normalizedEmail = normalizeValue(values.email);
  const normalizedPhone = normalizeValue(values.phone);
  const normalizedMessage = normalizeValue(values.message);
  const allowedGoals = new Set(goalOptions.map((goalOption) => goalOption.value));

  if (!normalizedName) {
    errors.name = validation.nameRequired;
  } else if (normalizedName.length < 3) {
    errors.name = validation.nameMin;
  }

  if (!normalizedEmail) {
    errors.email = validation.emailRequired;
  } else if (!EMAIL_REGEX.test(normalizedEmail)) {
    errors.email = validation.emailInvalid;
  }

  if (!normalizedPhone) {
    errors.phone = validation.phoneRequired;
  } else {
    const phoneDigits = normalizedPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      errors.phone = validation.phoneInvalid;
    }
  }

  if (!values.goal) {
    errors.goal = validation.goalRequired;
  } else if (!allowedGoals.has(values.goal)) {
    errors.goal = validation.goalInvalid;
  }

  if (!normalizedMessage) {
    errors.message = validation.messageRequired;
  } else if (normalizedMessage.length < 20) {
    errors.message = validation.messageMin;
  }

  if (!values.consent) {
    errors.consent = validation.consentRequired;
  }

  return errors;
};

const getGoalLabel = (goalValue, goalOptions) =>
  goalOptions.find((goalOption) => goalOption.value === goalValue)?.label ?? 'Não informado';

export const buildContactMessage = (values, clinic) => {
  const goalLabel = getGoalLabel(values.goal, clinic.contactForm.goalOptions);

  return [
    `Olá, equipe ${clinic.site.shortName}.`,
    '',
    'Gostaria de agendar uma consulta.',
    '',
    `Nome: ${normalizeValue(values.name)}`,
    `E-mail: ${normalizeValue(values.email)}`,
    `Telefone: ${normalizeValue(values.phone)}`,
    `Objetivo principal: ${goalLabel}`,
    `Mensagem: ${normalizeValue(values.message)}`,
  ].join('\n');
};

export const createWhatsAppUrl = (whatsAppNumber, message) =>
  `https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(message)}`;

export const createMailtoUrl = (email, subject, body) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
