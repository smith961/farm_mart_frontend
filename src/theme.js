const colors = {
  brand: '#006241',
  accent: '#00754a',
  house: '#1e3932',
  uplift: '#2b5148',
  mint: '#d4e9e2',
  cream: '#f2f0eb',
  ceramic: '#edebe9',
  cool: '#f9f9f9',
  white: '#ffffff',
  ink: 'rgba(0, 0, 0, 0.87)',
  muted: 'rgba(0, 0, 0, 0.58)',
  border: '#d6dbde',
  error: '#c82014',
};

const cardShadow = '0 0 0.5px rgba(0,0,0,0.14), 0 1px 1px rgba(0,0,0,0.24)';

export const themeOptions = {
  breakpoints: { values: { xs: 0, sm: 480, md: 768, lg: 1024, xl: 1440 } },
  palette: {
    primary: { main: colors.accent, dark: colors.brand, contrastText: colors.white },
    secondary: { main: colors.house, light: colors.uplift, contrastText: colors.white },
    background: { default: colors.cream, paper: colors.white },
    text: { primary: colors.ink, secondary: colors.muted },
    divider: colors.border,
    error: { main: colors.error },
  },
  typography: {
    fontFamily: '"Inter Variable", "Helvetica Neue", Helvetica, Arial, sans-serif',
    h1: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.5, color: colors.brand },
    h2: { fontSize: '1.5rem', fontWeight: 400, lineHeight: 1.5 },
    h3: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.5 },
    h4: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.5 },
    h5: { fontSize: '1.5rem', fontWeight: 400, lineHeight: 1.5 },
    h6: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.5 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem', lineHeight: 1.2, letterSpacing: '-0.01em' },
    body1: { lineHeight: 1.5, letterSpacing: '-0.01em' },
    body2: { lineHeight: 1.5, letterSpacing: '-0.01em' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': {
          '--fm-brand': colors.brand,
          '--fm-accent': colors.accent,
          '--fm-forest': colors.house,
          '--fm-uplift': colors.uplift,
          '--fm-mint': colors.mint,
          '--fm-paper': colors.cream,
          '--fm-ceramic': colors.ceramic,
          '--fm-cool': colors.cool,
          '--fm-white': colors.white,
          '--fm-ink': colors.ink,
          '--fm-muted': colors.muted,
          '--fm-border': colors.border,
          '--fm-card-shadow': cardShadow,
        },
        body: { letterSpacing: '-0.16px' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 44, padding: '7px 16px', borderRadius: 50,
          transition: 'background-color .2s ease, color .2s ease, border-color .2s ease, transform .2s ease',
          '&:active': { transform: 'scale(0.95)' },
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
        sizeSmall: { fontSize: '.875rem' },
        sizeLarge: { minHeight: 48, paddingInline: 24 },
        containedPrimary: { border: '1px solid transparent' },
      },
    },
    MuiFab: { styleOverrides: { root: { '&:active': { transform: 'scale(0.95)' } } } },
    MuiIconButton: { styleOverrides: { root: { '&:active': { transform: 'scale(0.95)' } } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', '&:active': { transform: 'scale(0.95)' } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: { styleOverrides: { root: { borderRadius: '12px', boxShadow: cardShadow } } },
    MuiCardContent: { styleOverrides: { root: { padding: 24 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: '12px' } } },
    MuiDialogTitle: { styleOverrides: { root: { padding: 24, fontSize: '1.5rem', fontWeight: 600 } } },
    MuiDialogContent: { styleOverrides: { root: { paddingInline: 24 } } },
    MuiMenu: { styleOverrides: { paper: { backgroundColor: colors.cool } } },
    MuiInputLabel: {
      styleOverrides: {
        outlined: {
          transform: 'translate(12px, 11px)',
          fontSize: '1.1875rem',
          '&.MuiInputLabel-shrink': { transform: 'translate(12px, -9px) scale(.74)' },
          '@media (max-width: 767px)': {
            fontSize: '1rem',
            transform: 'translate(12px, 13px)',
            '&.MuiInputLabel-shrink': { transform: 'translate(12px, -9px) scale(.81)' },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          backgroundColor: colors.white,
          '&.Mui-error': { backgroundColor: 'hsl(4 82% 43% / 5%)' },
          '&:has(:user-invalid)': { backgroundColor: 'hsl(4 82% 43% / 5%)' },
          '&:has([required]:user-valid)': { backgroundColor: 'hsl(160 32% 87% / 33%)' },
          '& .MuiOutlinedInput-notchedOutline legend': { fontSize: '.875rem' },
          '@media (max-width: 767px)': { '& .MuiOutlinedInput-notchedOutline legend': { fontSize: '.8125rem' } },
        },
        input: { padding: '12px', minHeight: '1.5rem' },
        inputMultiline: { padding: 0 },
        notchedOutline: { borderColor: colors.border },
      },
    },
  },
};
