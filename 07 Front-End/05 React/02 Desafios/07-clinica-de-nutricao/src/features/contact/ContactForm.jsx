import { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { clinic } from '../../data/clinic';
import styles from './ContactForm.module.css';
import {
  buildContactMessage,
  createMailtoUrl,
  createWhatsAppUrl,
  getInitialContactFormValues,
  validateContactForm,
} from './contactFormUtils';

const fieldOrder = ['name', 'email', 'phone', 'goal', 'message', 'consent'];

const ContactForm = () => {
  const [values, setValues] = useState(getInitialContactFormValues);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [statusSeverity, setStatusSeverity] = useState('info');
  const [submissionLinks, setSubmissionLinks] = useState(null);
  const fieldRefs = useRef({});

  const clearSubmissionFeedback = () => {
    setStatusMessage('');
    setStatusSeverity('info');
    setSubmissionLinks(null);
  };

  const attachRef = (fieldName) => (node) => {
    if (node) {
      fieldRefs.current[fieldName] = node;
    }
  };

  const focusFirstInvalidField = (nextErrors) => {
    const firstInvalidField = fieldOrder.find((fieldName) => nextErrors[fieldName]);
    if (!firstInvalidField) {
      return;
    }

    const fallbackNode = document.getElementById(`contact-${firstInvalidField}`);
    const focusTarget = fieldRefs.current[firstInvalidField] ?? fallbackNode;
    focusTarget?.focus();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    clearSubmissionFeedback();
    setValues((previousValues) => ({
      ...previousValues,
      [name]: value,
    }));

    setErrors((previousErrors) => {
      if (!previousErrors[name]) {
        return previousErrors;
      }

      return {
        ...previousErrors,
        [name]: undefined,
      };
    });
  };

  const handleConsentChange = (event) => {
    clearSubmissionFeedback();
    setValues((previousValues) => ({
      ...previousValues,
      consent: event.target.checked,
    }));

    setErrors((previousErrors) => {
      if (!previousErrors.consent) {
        return previousErrors;
      }

      return {
        ...previousErrors,
        consent: undefined,
      };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateContactForm(values, clinic.contactForm);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatusSeverity('error');
      setStatusMessage(clinic.contactForm.feedback.invalid);
      setSubmissionLinks(null);
      focusFirstInvalidField(nextErrors);
      return;
    }

    const message = buildContactMessage(values, clinic);
    const whatsappUrl = createWhatsAppUrl(clinic.site.whatsapp.number, message);
    const mailtoUrl = createMailtoUrl(clinic.site.email, clinic.contactForm.mail.subject, message);

    setStatusSeverity('success');
    setStatusMessage(clinic.contactForm.feedback.success);
    setSubmissionLinks({ whatsappUrl, mailtoUrl });
  };

  const { fields } = clinic.contactForm;
  const goalLabelByValue = clinic.contactForm.goalOptions.reduce((accumulator, goalOption) => {
    accumulator[goalOption.value] = goalOption.label;
    return accumulator;
  }, {});
  const statusLiveRegionRole = statusSeverity === 'error' ? 'alert' : 'status';
  const statusLiveMode = statusSeverity === 'error' ? 'assertive' : 'polite';

  return (
    <Card className={`reveal-up surface-card ${styles.card}`}>
      <CardContent className="surface-card-content">
        <Stack spacing={3}>
          <Box>
            <Typography id="contact-form-heading" variant="h4" gutterBottom>
              {clinic.contactForm.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {clinic.contactForm.description}
            </Typography>
          </Box>

          <Box component="form" onSubmit={handleSubmit} noValidate aria-labelledby="contact-form-heading">
            <Stack spacing={2.2}>
              <TextField
                id="contact-name"
                name="name"
                label={fields.name.label}
                placeholder={fields.name.placeholder}
                autoComplete={fields.name.autoComplete}
                value={values.name}
                onChange={handleChange}
                error={Boolean(errors.name)}
                helperText={errors.name || ' '}
                inputRef={attachRef('name')}
                required
                fullWidth
              />

              <TextField
                id="contact-email"
                name="email"
                type="email"
                label={fields.email.label}
                placeholder={fields.email.placeholder}
                autoComplete={fields.email.autoComplete}
                value={values.email}
                onChange={handleChange}
                error={Boolean(errors.email)}
                helperText={errors.email || ' '}
                inputRef={attachRef('email')}
                required
                fullWidth
              />

              <TextField
                id="contact-phone"
                name="phone"
                label={fields.phone.label}
                placeholder={fields.phone.placeholder}
                autoComplete={fields.phone.autoComplete}
                value={values.phone}
                onChange={handleChange}
                error={Boolean(errors.phone)}
                helperText={errors.phone || ' '}
                inputRef={attachRef('phone')}
                required
                fullWidth
              />

              <FormControl fullWidth required error={Boolean(errors.goal)}>
                <InputLabel id="contact-goal-label" shrink>
                  {fields.goal.label}
                </InputLabel>
                <Select
                  labelId="contact-goal-label"
                  id="contact-goal"
                  name="goal"
                  value={values.goal}
                  label={fields.goal.label}
                  onChange={handleChange}
                  inputRef={attachRef('goal')}
                  displayEmpty
                  renderValue={(selectedGoal) =>
                    selectedGoal ? (
                      goalLabelByValue[selectedGoal]
                    ) : (
                      <Typography component="span" color="text.secondary">
                        {fields.goal.placeholder}
                      </Typography>
                    )
                  }
                  inputProps={{
                    'aria-describedby': 'contact-goal-helper',
                  }}
                >
                  <MenuItem value="" disabled>
                    {fields.goal.placeholder}
                  </MenuItem>
                  {clinic.contactForm.goalOptions.map((goalOption) => (
                    <MenuItem key={goalOption.value} value={goalOption.value}>
                      {goalOption.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText id="contact-goal-helper">{errors.goal || ' '}</FormHelperText>
              </FormControl>

              <TextField
                id="contact-message"
                name="message"
                label={fields.message.label}
                placeholder={fields.message.placeholder}
                autoComplete={fields.message.autoComplete}
                value={values.message}
                onChange={handleChange}
                error={Boolean(errors.message)}
                helperText={errors.message || ' '}
                inputRef={attachRef('message')}
                required
                fullWidth
                minRows={4}
                multiline
              />

              <Box>
                <FormControlLabel
                  control={
                    <Checkbox
                      id="contact-consent"
                      checked={values.consent}
                      onChange={handleConsentChange}
                      inputRef={attachRef('consent')}
                      inputProps={{
                        'aria-describedby': errors.consent ? 'consent-error' : undefined,
                      }}
                    />
                  }
                  label={clinic.contactForm.consentLabel}
                />
                {errors.consent && (
                  <Typography id="consent-error" variant="body2" color="error.main" role="alert">
                    {errors.consent}
                  </Typography>
                )}
              </Box>

              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<SendRoundedIcon />}
                className={styles.submitButton}
              >
                {clinic.contactForm.submitLabel}
              </Button>

              {statusMessage && (
                <Alert severity={statusSeverity} role={statusLiveRegionRole} aria-live={statusLiveMode}>
                  {statusMessage}
                </Alert>
              )}

              {submissionLinks && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Button
                    component="a"
                    href={submissionLinks.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    color="secondary"
                    startIcon={<WhatsAppIcon />}
                  >
                    {clinic.contactForm.channelLinks.whatsappLabel}
                  </Button>
                  <Button
                    component="a"
                    href={submissionLinks.mailtoUrl}
                    variant="outlined"
                    startIcon={<EmailOutlinedIcon />}
                  >
                    {clinic.contactForm.channelLinks.emailLabel}
                  </Button>
                </Stack>
              )}
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ContactForm;
