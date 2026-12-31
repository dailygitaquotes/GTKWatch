import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { BookmarkKind, LocalityFilter, Nh10Report, Submission, SubmissionDraft } from '../types';
import { notify } from '../utils/dialog';
import * as storage from '../utils/storage';

interface AppState {
  /** Shared by all tabs, so choosing Tadong once applies everywhere. */
  locality: LocalityFilter;
  setLocality: (l: LocalityFilter) => void;
  isBookmarked: (kind: BookmarkKind, id: string) => boolean;
  toggleBookmark: (kind: BookmarkKind, id: string) => void;
  bookmarkCount: (kind: BookmarkKind) => number;
  submissions: Submission[];
  /** Rejects if the phone could not save it. */
  addSubmission: (s: Submission) => Promise<void>;
  removeSubmission: (id: string) => Promise<void>;
  /** Newest first. Same promise rule as addSubmission. */
  nh10Reports: Nh10Report[];
  addNh10Report: (r: Nh10Report) => Promise<void>;
  removeNh10Report: (id: string) => Promise<void>;
  savedDraft: SubmissionDraft | null;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [locality, setLocality] = useState<LocalityFilter>('All');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [nh10Reports, setNh10Reports] = useState<Nh10Report[]>([]);
  const [savedDraft, setSavedDraft] = useState<SubmissionDraft | null>(null);

  // Refs hold the latest lists so quick repeated taps never overwrite each other.
  const bookmarksRef = useRef<string[]>([]);
  const submissionsRef = useRef<Submission[]>([]);
  const reportsRef = useRef<Nh10Report[]>([]);

  useEffect(() => {
    (async () => {
      const [b, s, r, d] = await Promise.all([
        storage.loadBookmarks(),
        storage.loadSubmissions(),
        storage.loadNh10Reports(),
        storage.loadDraft(),
      ]);
      bookmarksRef.current = b;
      submissionsRef.current = s;
      setBookmarks(b);
      setSubmissions(s);
      reportsRef.current = r;
      setNh10Reports(r);
      setSavedDraft(d);
      setReady(true);
    })();
  }, []);

  const toggleBookmark = useCallback((kind: BookmarkKind, id: string) => {
    const key = `${kind}:${id}`;
    const current = bookmarksRef.current;
    const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
    bookmarksRef.current = next;
    setBookmarks(next);
    storage.saveBookmarks(next).catch(() =>
      notify('Bookmark not saved', 'Your phone may be out of storage. Please try again.'),
    );
  }, []);

  const saveSubmissions = useCallback(async (next: Submission[]) => {
    await storage.saveSubmissions(next);
    submissionsRef.current = next;
    setSubmissions(next);
  }, []);

  const addSubmission = useCallback(
    (s: Submission) => saveSubmissions([s, ...submissionsRef.current]),
    [saveSubmissions],
  );
  const removeSubmission = useCallback(
    (id: string) => saveSubmissions(submissionsRef.current.filter((s) => s.id !== id)),
    [saveSubmissions],
  );

  const saveReports = useCallback(async (next: Nh10Report[]) => {
    await storage.saveNh10Reports(next);
    reportsRef.current = next;
    setNh10Reports(next);
  }, []);
  const addNh10Report = useCallback(
    (r: Nh10Report) => saveReports([r, ...reportsRef.current]),
    [saveReports],
  );
  const removeNh10Report = useCallback(
    (id: string) => saveReports(reportsRef.current.filter((r) => r.id !== id)),
    [saveReports],
  );

  const value = useMemo<AppState>(
    () => ({
      locality,
      setLocality,
      isBookmarked: (kind, id) => bookmarks.includes(`${kind}:${id}`),
      toggleBookmark,
      bookmarkCount: (kind) => bookmarks.filter((k) => k.startsWith(`${kind}:`)).length,
      submissions,
      addSubmission,
      removeSubmission,
      nh10Reports,
      addNh10Report,
      removeNh10Report,
      savedDraft,
    }),
    [
      locality,
      bookmarks,
      submissions,
      nh10Reports,
      savedDraft,
      toggleBookmark,
      addSubmission,
      removeSubmission,
      addNh10Report,
      removeNh10Report,
    ],
  );

  // Reading local storage takes a few milliseconds; wait so nothing flickers.
  if (!ready) return null;
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
