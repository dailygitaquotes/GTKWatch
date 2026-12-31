import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { newId } from './storage';

export const MAX_PHOTOS = 4;

// Only the file name is saved. The phone can move the app's folder when the app
// updates, so a full path saved today may not work tomorrow.
const folder = () => new Directory(Paths.document, 'post-photos');

/** Address to give an <Image>. */
export const photoUri = (name: string) => (Platform.OS === 'web' ? name : new File(folder(), name).uri);

/**
 * Opens the phone's photo picker and copies the chosen photos into the app, so
 * they stay even if the originals are deleted. Returns their saved names.
 */
export async function pickPhotos(room: number): Promise<string[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    orderedSelection: true,
    selectionLimit: room,
    quality: 0.6,
  });
  if (result.canceled) return [];

  // Some Android phones ignore selectionLimit.
  const chosen = result.assets.slice(0, room);
  if (Platform.OS === 'web') return chosen.map((a) => a.uri); // browser preview only

  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true });
  const names: string[] = [];
  try {
    for (const asset of chosen) {
      const extension = asset.uri.match(/\.(\w{3,4})$/)?.[1]?.toLowerCase() ?? 'jpg';
      const name = `${newId()}.${extension}`;
      await new File(asset.uri).copy(new File(dir, name));
      names.push(name);
    }
  } catch (error) {
    deletePhotos(names);
    throw error;
  }
  return names;
}

/** A file that is already gone is not a problem. */
export function deletePhotos(names: string[] = []) {
  if (Platform.OS === 'web') return;
  for (const name of names) {
    try {
      const file = new File(folder(), name);
      if (file.exists) file.delete();
    } catch {
      // Leaves an unused file behind, which does no harm.
    }
  }
}
