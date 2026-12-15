import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useThemeMode } from '../hooks/useThemeMode';

export function ThemeToggle() {
  const { mode, toggleMode } = useThemeMode();
  const isDark = mode === 'dark';
  const label = isDark ? 'Ativar modo claro' : 'Ativar modo escuro';

  return (
    <Tooltip arrow title={label}>
      <IconButton
        aria-label={label}
        aria-pressed={isDark}
        onClick={toggleMode}
        size="small"
        sx={{
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          color: 'text.secondary',
          height: 40,
          transition: (theme) => theme.transitions.create(['background-color', 'border-color', 'color', 'transform']),
          width: 40,
          '&:hover': {
            bgcolor: 'action.hover',
            borderColor: 'primary.main',
            color: 'primary.main',
            transform: 'translateY(-1px)',
          },
        }}
      >
        {isDark ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
}
