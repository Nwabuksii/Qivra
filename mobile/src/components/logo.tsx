import React from 'react';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/lib/theme';

/**
 * The template's logo: an infinity loop with speech-bubble tails.
 * `size` is the width in px (28 in the app bar, 48 on the sign-in screen); the height is half of it.
 */
export default function Logo({ size = 28 }: { size?: number }) {
  const { c } = useTheme();
  return (
    <Svg width={size} height={size / 2} viewBox="0 0 100 50" fill="none" stroke={c.text} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M50 25c0-10-8-20-20-20S10 15 10 25s8 20 20 20c8 0 15-5 20-12 5 7 12 12 20 12 12 0 20-10 20-20S82 5 70 5 50 15 50 25z" />
      <Path d="M25 45l-5 10 10-8" />
      <Path d="M75 45l5 10-10-8" />
    </Svg>
  );
}
