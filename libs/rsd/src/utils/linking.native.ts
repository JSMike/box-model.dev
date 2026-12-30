import { Linking } from 'react-native';

export const isNative = true;
export function openURL(url: string): void {
  void Linking.openURL(url);
}
