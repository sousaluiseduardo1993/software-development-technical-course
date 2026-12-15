import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import { Navigation } from '../components/Navigation';
import { Footer } from '../sections/Footer';

type MainLayoutProps = {
  children: ReactNode;
};

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box
        component="a"
        href="#main-content"
        sx={{
          bgcolor: 'primary.main',
          borderRadius: '12px',
          color: 'primary.contrastText',
          fontWeight: 700,
          left: 12,
          px: 2,
          py: 1.25,
          position: 'fixed',
          textDecoration: 'none',
          top: 12,
          transform: 'translateY(calc(-100% - 20px))',
          transition: (theme) => theme.transitions.create('transform'),
          zIndex: (theme) => theme.zIndex.tooltip + 1,
          '&:focus': {
            transform: 'translateY(0)',
          },
        }}
      >
        Pular para o conteúdo
      </Box>
      <Navigation />
      <Box
        component="main"
        id="main-content"
        tabIndex={-1}
        sx={{
          minHeight: '60vh',
          overflowX: 'clip',
          '&:focus': {
            outline: 'none',
          },
        }}
      >
        {children}
      </Box>
      <Footer />
    </Box>
  );
}
