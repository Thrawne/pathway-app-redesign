// Values come from the Pathway Figma variables (colors/accent/*, colors/base/grey/*, scale/*).
export const c = {
  accent50: '#F6F0FF',
  accent100: '#ECE1FD',
  accent200: '#D8C2FC',
  accent400: '#B285F9',
  accent500: '#9E67F7',
  accent600: '#7F52C6',
  accent700: '#5F3E94',
  accent900: '#201531',
  grey50: '#F2F2F2',
  grey100: '#E4E4E4',
  grey200: '#C8C8C8',
  grey300: '#ADADAD',
  grey500: '#767676',
  grey600: '#5E5E5E',
  grey700: '#474747',
  grey800: '#2F2F2F',
  grey900: '#181818',
  ink: '#101010',
  white: '#FFFFFF',
  surface: '#FAFAFA',
  divider: '#ECECEC',
  scrim: 'rgba(0,0,0,0.4)',
  // level tags
  greenBg: '#CCF4DF',
  greenFg: '#0F6B3A',
  amberBg: '#FFF1D7',
  amberFg: '#8A5A00',
  redBg: '#FDE0DC',
  redFg: '#B3261E',
  green500: '#00C660',
} as const;

// Font family names registered in app/_layout.tsx.
export const f = {
  heading: 'Borscha-SemiBold',
  regular: 'NeueMontreal-Regular',
  medium: 'NeueMontreal-Medium',
  bold: 'NeueMontreal-Bold',
} as const;

// Text styles used across the Figma screens. letterSpacing is in px, as Figma gives it.
export const t = {
  h5: { fontFamily: f.heading, fontSize: 24, lineHeight: 28, letterSpacing: -0.48, color: c.ink },
  h6: { fontFamily: f.heading, fontSize: 20, lineHeight: 24, letterSpacing: 0.4, color: c.grey900 },
  lg: { fontFamily: f.medium, fontSize: 18, lineHeight: 24, letterSpacing: -0.18, color: c.grey900 },
  md: { fontFamily: f.medium, fontSize: 16, lineHeight: 20, letterSpacing: 0.16, color: c.grey900 },
  mdRegular: { fontFamily: f.regular, fontSize: 16, lineHeight: 24, letterSpacing: 0.16, color: c.grey900 },
  sm: { fontFamily: f.medium, fontSize: 14, lineHeight: 20, letterSpacing: -0.14, color: c.grey500 },
  smRegular: { fontFamily: f.regular, fontSize: 14, lineHeight: 20, color: c.grey600 },
  xs: { fontFamily: f.medium, fontSize: 12, lineHeight: 16, letterSpacing: -0.12, color: c.grey500 },
  xsRegular: { fontFamily: f.regular, fontSize: 12, lineHeight: 18, color: c.grey700 },
} as const;
