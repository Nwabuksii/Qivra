import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/lib/theme';

export type IconName = 'home' | 'style' | 'people' | 'drafts' | 'sun' | 'moon';

/** The template's line icons (24x24 grid, 1.5 stroke). Colour defaults to the ink colour. */
export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color?: string }) {
  const { c } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? c.text} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {name === 'home' && (
        <>
          <Path d="M3 11.5L12 4l9 7.5" />
          <Path d="M5.5 10v10h4v-5h5v5h4V10" />
        </>
      )}
      {name === 'style' && <Path d="M12 3l2.2 6.2L21 11.4l-6.8 2.2L12 21l-2.2-7.4L3 11.4l6.8-2.2z" />}
      {name === 'people' && (
        <>
          <Circle cx={12} cy={8} r={3.5} />
          <Path d="M4.5 20c.7-3.5 3.7-6 7.5-6s6.8 2.5 7.5 6" />
        </>
      )}
      {name === 'drafts' && (
        <>
          <Rect x={3} y={5.5} width={18} height={13} rx={1.5} />
          <Path d="M3.5 7l8.5 6 8.5-6" />
        </>
      )}
      {name === 'sun' && (
        <>
          <Circle cx={12} cy={12} r={4} />
          <Path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </>
      )}
      {name === 'moon' && <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />}
    </Svg>
  );
}
