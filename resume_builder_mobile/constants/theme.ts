/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#808080'; // Grey for tint
const tintColorDark = '#F5F5DC'; // Cream for dark tint

export const Colors = {
  light: {
    text: '#000000', // Black text on light background
    background: '#F5F5DC', // Cream background
    tint: tintColorLight,
    icon: '#808080', // Grey for icons
    tabIconDefault: '#808080', // Grey for inactive tabs
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#FFFFFF', // White text on black background
    background: '#000000', // Black background
    tint: tintColorDark,
    icon: '#F5F5DC', // Cream for icons
    tabIconDefault: '#F5F5DC', // Cream for inactive tabs
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
