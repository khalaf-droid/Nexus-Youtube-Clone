export const colors = {
  light: {
    background: '#F9F9F9',
    onBackground: '#0F0F0F',
    surface: '#FFFFFF',
    surfaceDim: '#F3F3F3',
    surfaceBright: '#FFFFFF',
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: '#F9F9F9',
    surfaceContainer: '#F5F5F5',
    surfaceContainerHigh: '#EEEEEE',
    surfaceContainerHighest: '#E8E8E8',
    surfaceVariant: '#E5E5E5',
    onSurface: '#0F0F0F',
    onSurfaceVariant: '#606060',
    divider: '#E5E5E5',
    primary: '#FFCC00',
    onPrimary: '#000000',
    accent: '#3EA6FF',
    onAccent: '#000000',
    success: '#2BA640',
    error: '#FF4C4C',
    warning: '#FFA726',
    info: '#29B6F6',
  },
  dark: {
    background: '#0F0F0F',
    onBackground: '#FFFFFF',
    surface: '#1A1A1A',
    surfaceDim: '#131313',
    surfaceBright: '#1F1F1F',
    surfaceContainerLowest: '#0F0F0F',
    surfaceContainerLow: '#131313',
    surfaceContainer: '#1A1A1A',
    surfaceContainerHigh: '#222222',
    surfaceContainerHighest: '#2A2A2A',
    surfaceVariant: '#2A2A2A',
    onSurface: '#FFFFFF',
    onSurfaceVariant: '#AAAAAA',
    divider: '#333333',
    primary: '#FFCC00',
    onPrimary: '#000000',
    accent: '#3EA6FF',
    onAccent: '#000000',
    success: '#2BA640',
    error: '#FF4C4C',
    warning: '#FFA726',
    info: '#29B6F6',
  },
} as const;

export const typography = {
  displayLg: { size: '1.5rem', lineHeight: '2rem', weight: '700' },
  headlineLg: { size: '1.25rem', lineHeight: '1.75rem', weight: '600' },
  headlineMd: { size: '1.125rem', lineHeight: '1.5rem', weight: '600' },
  body: { size: '0.875rem', lineHeight: '1.25rem', weight: '500' },
  caption: { size: '0.75rem', lineHeight: '1rem', weight: '400' },
  small: { size: '0.625rem', lineHeight: '0.875rem', weight: '400' },
} as const;

export const radius = {
  global: '12px',
  sm: '0.25rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
  xxl: '1.5rem',
  full: '9999px',
} as const;

export const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  gutter: '1.5rem',
} as const;

export const shadows = {
  DEFAULT: '0 4px 20px rgba(0, 0, 0, 0.08)',
  dark: '0 4px 12px rgba(0, 0, 0, 0.4)',
  overlay: '0 8px 30px rgba(0, 0, 0, 0.12)',
} as const;

export const zIndex = {
  dropdown: 10,
  sticky: 20,
  fixed: 30,
  modal: 40,
  popover: 50,
  tooltip: 60,
  notification: 70,
} as const;

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

export const motion = {
  shimmer: '1.5s infinite linear',
  fadeIn: '0.3s ease-out forwards',
  slideUp: '0.4s ease-out forwards',
} as const;
