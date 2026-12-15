import { Fragment } from 'react';
import { Stack, Typography } from '@mui/material';
import styles from './SectionHeader.module.css';

const SectionHeader = ({ id, eyebrow, title, subtitle, align = 'left' }) => {
  const isCentered = align === 'center';
  const subtitleLines = subtitle ? subtitle.split('\n') : [];

  return (
    <Stack
      spacing={1.6}
      textAlign={align}
      className={`${styles.sectionHeader} ${isCentered ? styles.sectionHeaderCenter : ''}`.trim()}
    >
      {eyebrow && (
        <Typography
          variant="overline"
          className={`${styles.eyebrow} ${isCentered ? styles.eyebrowCenter : ''}`.trim()}
        >
          {eyebrow}
        </Typography>
      )}
      <Typography id={id} variant="h2" color="text.primary">
        {title}
      </Typography>
      {subtitle && (
        <Typography
          variant="subtitle1"
          color="text.secondary"
          className={`${styles.subtitle} ${isCentered ? styles.subtitleCenter : ''}`.trim()}
        >
          {subtitleLines.map((line, index) => (
            <Fragment key={`${line}-${index}`}>
              {line}
              {index < subtitleLines.length - 1 && <br />}
            </Fragment>
          ))}
        </Typography>
      )}
    </Stack>
  );
};

export default SectionHeader;
