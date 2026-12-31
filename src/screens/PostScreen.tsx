import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { PhotoField } from '../components/PhotoField';
import { ScreenHeader } from '../components/ScreenHeader';
import { SelectField } from '../components/SelectField';
import { SubmissionCard } from '../components/SubmissionCard';
import { useApp } from '../context/AppContext';
import { colors, radius, space } from '../theme';
import { CITY_WIDE, LOCALITIES, SUBMISSION_CATEGORIES } from '../types';
import type { PostLocality, Submission, SubmissionCategory, SubmissionDraft } from '../types';
import { confirmAction, notify } from '../utils/dialog';
import { normalisePhone } from '../utils/format';
import { deletePhotos, MAX_PHOTOS } from '../utils/photos';
import { newId, saveDraft } from '../utils/storage';

const EMPTY: SubmissionDraft = {
  category: 'Services',
  locality: null,
  title: '',
  phone: '',
  description: '',
  price: '',
};
const LOCALITY_OPTIONS: PostLocality[] = [CITY_WIDE, ...LOCALITIES];

const HINTS: Record<SubmissionCategory, { title: string; description: string }> = {
  Services: { title: 'e.g. Bikash Rai, Plumber', description: 'What you do, your timings, how far you travel' },
  Rent: { title: 'e.g. 2BHK with balcony', description: 'Rooms, water, parking, furnished or not' },
  'Civic Alert': { title: 'e.g. Water supply off till evening', description: 'What happened, where, and until when' },
  'Local Entrepreneur': { title: "e.g. Aama's Oven", description: 'What you make or offer, and your hours' },
  'Buy & Sell': { title: 'e.g. Room heater, 1 year old', description: 'Condition, age and pick-up details' },
};

const takesPrice = (c: SubmissionCategory) => c === 'Rent' || c === 'Buy & Sell';

type Errors = Partial<Record<keyof SubmissionDraft, string>>;

function validate(f: SubmissionDraft): Errors {
  const e: Errors = {};
  if (f.title.trim().length < 3) e.title = 'Enter a title or name (at least 3 letters).';
  if (!f.locality) e.locality = 'Choose an area.';
  if (!normalisePhone(f.phone)) e.phone = 'Enter a 10-digit Indian mobile number.';
  if (f.description.trim().length < 10) e.description = 'Add a few more words (at least 10 letters).';
  if (takesPrice(f.category) && f.price && !(Number(f.price) > 0)) e.price = 'Enter a price above 0, or leave it empty.';
  return e;
}

export function PostScreen() {
  const { submissions, addSubmission, removeSubmission, savedDraft } = useApp();
  const [form, setForm] = useState<SubmissionDraft>({ ...EMPTY, ...savedDraft });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [justSent, setJustSent] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const listY = useRef(0);

  // Keep a half-written post if the app closes.
  useEffect(() => {
    const timer = setTimeout(() => saveDraft(form).catch(() => {}), 400);
    return () => clearTimeout(timer);
  }, [form]);

  const set = <K extends keyof SubmissionDraft>(key: K, value: SubmissionDraft[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setJustSent(false);
  };

  const submit = async () => {
    if (saving) return;
    const found = validate(form);
    setErrors(found);
    const phone = normalisePhone(form.phone);
    if (Object.keys(found).length || !phone || !form.locality) return;

    const submission: Submission = {
      id: newId(),
      category: form.category,
      title: form.title.trim(),
      locality: form.locality,
      phone,
      description: form.description.trim(),
      ...(takesPrice(form.category) && form.price ? { price: Number(form.price) } : {}),
      ...(form.photos?.length ? { photos: form.photos } : {}),
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    setSaving(true);
    try {
      await addSubmission(submission);
      setForm({ ...EMPTY, category: form.category });
      setJustSent(true);
      setTimeout(() => scroll.current?.scrollTo({ y: Math.max(listY.current - 12, 0), animated: true }), 150);
    } catch {
      notify('Not saved', 'Your phone may be out of storage. Your text is still in the form, so you can try again.');
    } finally {
      setSaving(false);
    }
  };

  const askDelete = (s: Submission) =>
    confirmAction('Delete this submission?', `"${s.title}" will be removed from this phone.`, 'Delete', () => {
      removeSubmission(s.id)
        .then(() => deletePhotos(s.photos))
        .catch(() => notify('Not deleted', 'Please try again.'));
    });

  const hint = HINTS[form.category];
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScreenHeader title="Post" subtitle="Add a listing or alert" />
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerStyle={styles.content}
      >
        <Field label="Category">
          <View style={styles.categories}>
            {SUBMISSION_CATEGORIES.map((c) => {
              const selected = c === form.category;
              return (
                <Pressable
                  key={c}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => set('category', c)}
                  style={[styles.category, selected && styles.categoryOn]}
                >
                  <Text style={[styles.categoryText, selected && styles.categoryTextOn]}>{c}</Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Area" error={errors.locality}>
          <SelectField
            label="Area"
            placeholder="Choose an area"
            options={LOCALITY_OPTIONS}
            value={form.locality}
            onChange={(v) => set('locality', v)}
            invalid={!!errors.locality}
          />
        </Field>

        <Field label="Title or name" error={errors.title}>
          <TextInput
            accessibilityLabel="Title or name"
            value={form.title}
            onChangeText={(v) => set('title', v)}
            placeholder={hint.title}
            placeholderTextColor={colors.textMuted}
            maxLength={80}
            style={[styles.input, errors.title && styles.invalid]}
          />
        </Field>

        <Field label="Phone / WhatsApp number" error={errors.phone}>
          <TextInput
            accessibilityLabel="Phone or WhatsApp number"
            value={form.phone}
            onChangeText={(v) => set('phone', v)}
            placeholder="10-digit mobile number"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            autoComplete="tel"
            maxLength={16}
            style={[styles.input, errors.phone && styles.invalid]}
          />
        </Field>

        {takesPrice(form.category) ? (
          <Field label={form.category === 'Rent' ? 'Rent per month in ₹ (optional)' : 'Price in ₹ (optional)'} error={errors.price}>
            <TextInput
              accessibilityLabel="Price in rupees"
              value={form.price}
              onChangeText={(v) => set('price', v.replace(/\D/g, ''))}
              placeholder="e.g. 12000"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={8}
              style={[styles.input, errors.price && styles.invalid]}
            />
          </Field>
        ) : null}

        <Field label="Short description" error={errors.description}>
          <TextInput
            accessibilityLabel="Description"
            value={form.description}
            onChangeText={(v) => set('description', v)}
            placeholder={hint.description}
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={400}
            style={[styles.input, styles.multiline, errors.description && styles.invalid]}
          />
        </Field>

        <Field label={`Photos (optional, up to ${MAX_PHOTOS})`}>
          <PhotoField
            photos={form.photos ?? []}
            onAdd={(names) => setForm((f) => ({ ...f, photos: [...(f.photos ?? []), ...names].slice(0, MAX_PHOTOS) }))}
            onRemove={(name) => {
              setForm((f) => ({ ...f, photos: f.photos?.filter((p) => p !== name) }));
              deletePhotos([name]);
            }}
          />
          <Text style={styles.hint}>Please don't include other people's faces, ID cards or number plates.</Text>
        </Field>

        <Pressable
          accessibilityRole="button"
          disabled={saving}
          onPress={submit}
          style={({ pressed }) => [styles.submit, (pressed || saving) && styles.submitPressed]}
        >
          <Text style={styles.submitText}>{saving ? 'Saving…' : 'Submit for approval'}</Text>
        </Pressable>
        {hasErrors ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            Please fix the fields marked in red.
          </Text>
        ) : null}

        <View
          style={styles.mine}
          onLayout={(e) => {
            listY.current = e.nativeEvent.layout.y;
          }}
        >
          <Text accessibilityRole="header" style={styles.mineTitle}>
            My Submissions{submissions.length ? ` (${submissions.length})` : ''}
          </Text>
          {justSent ? (
            <Text accessibilityLiveRegion="polite" style={styles.sent}>
              Saved on this phone. It will wait here for approval.
            </Text>
          ) : null}
          {submissions.length ? (
            submissions.map((s) => <SubmissionCard key={s.id} submission={s} onDelete={() => askDelete(s)} />)
          ) : (
            <EmptyState title="Nothing posted yet" message="What you submit above will show here." />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: space.lg, paddingTop: space.sm, paddingBottom: 40, gap: 14 },
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '700', color: colors.slate },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  category: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: colors.card,
  },
  categoryOn: { backgroundColor: colors.slate, borderColor: colors.slate },
  categoryText: { fontSize: 14, fontWeight: '600', color: colors.slate },
  categoryTextOn: { color: '#FFFFFF' },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.slate,
    backgroundColor: colors.card,
  },
  multiline: { minHeight: 84, textAlignVertical: 'top' },
  invalid: { borderColor: colors.red },
  hint: { fontSize: 13, color: colors.textMuted },
  error: { fontSize: 14, color: colors.red },
  submit: {
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitPressed: { opacity: 0.75 },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  mine: { gap: space.md, marginTop: space.md, paddingTop: 20, borderTopWidth: 1, borderTopColor: colors.border },
  mineTitle: { fontSize: 19, fontWeight: '800', color: colors.slate },
  sent: { fontSize: 14, fontWeight: '600', color: colors.emeraldText },
});
