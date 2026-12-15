import { Box, Container } from '@mui/material';
import styles from './Section.module.css';

const Section = ({
  id,
  children,
  className,
  maxWidth = 'lg',
  containerProps,
  labelledBy,
  ariaLabel,
}) => {
  const sectionClassName = className ? `${styles.section} ${className}` : styles.section;

  return (
    <Box
      component="section"
      id={id}
      className={sectionClassName}
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
    >
      <Container maxWidth={maxWidth} {...containerProps}>
        {children}
      </Container>
    </Box>
  );
};

export default Section;
