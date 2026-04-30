export const colors = {
  background: '#F7F3EE',
  surface: '#FFFDFC',
  surfaceAlt: '#F1E8DF',
  ink: '#241B17',
  muted: '#7A6F68',
  faint: '#B8AAA0',
  border: '#E8DDD4',
  primary: '#FF4D6D',
  primaryDark: '#C9184A',
  lavender: '#8C7CF0',
  mint: '#49B99E',
  amber: '#FFB703',
  blue: '#4E8DF5',
  danger: '#E05252',
  success: '#2E9D72',
  white: '#FFFFFF',
  black: '#000000',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 44,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 26,
  xl: 34,
  pill: 999,
};

export const typography = {
  display: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800' as const,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800' as const,
  },
  cardTitle: {
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '800' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as const,
  },
};

export const shadows = {
  card: {
    shadowColor: '#2A1810',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 5,
  },
};

export const motion = {
  quick: 160,
  standard: 240,
  slow: 420,
};
