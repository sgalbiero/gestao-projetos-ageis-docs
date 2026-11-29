import { alpha, createTheme } from '@mui/material/styles';

const primary = '#123A5A';
const action = '#17679B';

export const layoutTokens = {
  drawerWidth: 264,
  drawerCollapsedWidth: 80,
  contentMaxWidth: 1180,
} as const;

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: primary, light: '#E9F3FB', dark: '#0B2A40', contrastText: '#FFFFFF' },
    secondary: { main: action, light: '#DDEFF9', dark: '#0F527D', contrastText: '#FFFFFF' },
    background: { default: '#F3F6F9', paper: '#FFFFFF' },
    text: { primary: '#15293A', secondary: '#607484' },
    divider: '#DCE5EC',
    success: { main: '#21643A', light: '#E7F5EB', dark: '#16482A' },
    warning: { main: '#9A5B16', light: '#FFF4E5', dark: '#6A3D0D' },
    error: { main: '#B42318', light: '#FDECEA', dark: '#7A1912' },
    info: { main: '#246B94', light: '#E8F3F9', dark: '#174B69' },
    action: {
      hover: alpha(primary, 0.06),
      selected: alpha(action, 0.12),
      disabled: '#8393A0',
      disabledBackground: '#E4E9ED',
      focus: alpha(action, 0.22),
    },
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontSize: 'clamp(1.75rem, 4vw, 2.25rem)', lineHeight: 1.2, fontWeight: 700 },
    h2: { fontSize: '1.5rem', lineHeight: 1.3, fontWeight: 700 },
    h3: { fontSize: '1.125rem', lineHeight: 1.4, fontWeight: 700 },
    h4: { fontSize: '1.5rem', lineHeight: 1.3, fontWeight: 700 },
    h5: { fontSize: '1.125rem', lineHeight: 1.4, fontWeight: 700 },
    h6: { fontSize: '1rem', lineHeight: 1.45, fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    button: { fontWeight: 700, textTransform: 'none', letterSpacing: 0 },
  },
  shape: { borderRadius: 12 },
  spacing: 8,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { minWidth: 320 },
        '::selection': { backgroundColor: alpha(action, 0.2) },
        '*:focus-visible': { outline: `3px solid ${alpha(action, 0.7)}`, outlineOffset: 2 },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          '&.Mui-focusVisible': {
            outline: `3px solid ${alpha(action, 0.7)}`,
            outlineOffset: 2,
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 42, borderRadius: 9, paddingInline: 18 },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
        outlined: { borderColor: '#DCE5EC' },
      },
    },
    MuiTextField: { defaultProps: { variant: 'outlined', fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FFFFFF',
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 2 },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 10, alignItems: 'center' },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 9 } } },
  },
});
