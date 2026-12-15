import Box, { type BoxProps } from '@mui/material/Box';
import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

type AnimatedSectionProps = BoxProps & {
  children: ReactNode;
  delay?: number;
};

export function AnimatedSection({ children, delay = 0, ...boxProps }: AnimatedSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <Box component="section" {...boxProps} sx={[{ scrollMarginTop: '96px' }, ...(Array.isArray(boxProps.sx) ? boxProps.sx : [boxProps.sx])]}>
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45, delay, ease: 'easeOut' }}
        style={{ width: '100%' }}
      >
        {children}
      </motion.div>
    </Box>
  );
}
