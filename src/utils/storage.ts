import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NewsItem, Nh10Report, Submission, SubmissionDraft } from '../types';

const KEYS = {
  bookmarks: 'gtkwatch:bookmarks:v1',
  nh10Reports: 'gtkwatch:nh10-reports:v1',
  submissions: 'gtkwatch:submissions:v1',
  news: 'gtkwatch:sikkim-express:v1',
  draft: 'gtkwatch:draft:v1',
};

/** Returns the fallback if nothing is saved or the saved value is unreadable. */
async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
const write = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

// The save functions reject if the phone could not store the value.

/** Bookmarks are stored as "kind:id", for example "service:sv1". */
export const loadBookmarks = () => read<string[]>(KEYS.bookmarks, []);
export const saveBookmarks = (list: string[]) => write(KEYS.bookmarks, list);

export const loadNh10Reports = () => read<Nh10Report[]>(KEYS.nh10Reports, []);
export const saveNh10Reports = (list: Nh10Report[]) => write(KEYS.nh10Reports, list);

export const loadSubmissions = () => read<Submission[]>(KEYS.submissions, []);
export const saveSubmissions = (list: Submission[]) => write(KEYS.submissions, list);

/** Last headlines, so they can be read without internet. */
export const loadNews = () => read<NewsItem[]>(KEYS.news, []);
export const saveNews = (list: NewsItem[]) => write(KEYS.news, list);

export const loadDraft = () => read<SubmissionDraft | null>(KEYS.draft, null);
export const saveDraft = (draft: SubmissionDraft) => write(KEYS.draft, draft);

export const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
