import { SvgXml } from 'react-native-svg';
import { StyleProp, ViewStyle } from 'react-native';

import { art, ArtName } from './art-data';

/** Renders one of the SVGs exported from Figma (see scripts/build-art.js). */
export function Art({
  name,
  width,
  height,
  color,
  style,
}: {
  name: ArtName;
  width: number;
  height: number;
  /** Replaces the default dark fill/stroke of single-colour icons (nav icons). */
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  let xml: string = art[name];
  if (color) xml = xml.replace(/#474747|#9E67F7|#767676/g, color);
  return <SvgXml xml={xml} width={width} height={height} style={style} />;
}

export function Logo({ width = 125, color }: { width?: number; color?: string }) {
  let xml: string = art.logo;
  if (color) xml = xml.replace(/#7F52C6/g, color);
  return <SvgXml xml={xml} width={width} height={(width * 24) / 125} />;
}
