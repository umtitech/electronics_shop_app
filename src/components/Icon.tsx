import React from 'react';
import { Feather } from '@expo/vector-icons';

export type IconName = keyof typeof Feather.glyphMap;

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: any;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, color = '#64748B', style }) => {
  return <Feather name={name} size={size} color={color} style={style} />;
};

export default Icon;
