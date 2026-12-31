import { Linking, Platform, Share } from 'react-native';
import type { CivicPost } from '../types';
import { notify } from './dialog';

async function open(url: string, failure: string) {
  try {
    await Linking.openURL(url);
  } catch {
    notify("Couldn't open", failure);
  }
}

export const callNumber = (phone: string) =>
  open(`tel:${phone}`, 'This device cannot make phone calls.');

// wa.me links open the WhatsApp app if installed, or the browser if not.
export const openWhatsApp = (phone: string, message: string) =>
  open(
    `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`,
    'WhatsApp could not be opened on this device.',
  );

export const openInstagram = (handle: string) =>
  open(`https://www.instagram.com/${handle}/`, 'Instagram could not be opened on this device.');

export const openInBrowser = (url: string) => open(url, 'The page could not be opened. Please check your internet.');

/** Opens the phone's own share menu (WhatsApp, SMS, copy and so on). */
export async function sharePost(post: CivicPost) {
  const message = [
    post.title,
    `${post.category} · ${post.locality}`,
    '',
    post.description,
    ...(post.phone ? ['', `Contact: ${post.phone}`] : []),
    ...(post.sourceUrl ? ['', `More: ${post.sourceUrl}`] : []),
    '',
    post.sample ? 'Shared from GTK Watch (sample post, not a real notice)' : 'Shared from GTK Watch',
  ].join('\n');

  // Many desktop browsers have no share menu, so use WhatsApp there.
  if (Platform.OS === 'web' && !('share' in navigator)) {
    return open(`https://wa.me/?text=${encodeURIComponent(message)}`, 'WhatsApp could not be opened.');
  }
  try {
    await Share.share({ message });
  } catch {
    // On web, closing the share menu counts as an error. That needs no message.
    if (Platform.OS !== 'web') notify("Couldn't share", 'Please try again.');
  }
}
