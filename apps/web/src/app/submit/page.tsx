'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import type { Section } from '@tang/shared';

export default function SubmitPage() {
  const { isAuthenticated, checkAuth, wallet } = useAuthStore();
  const router = useRouter();
  const [sections, setSections] = useState<Section[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    section_id: '',
    title: '',
    body: '',
    byline: '',
  });

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    api.getSections().then(({ data }) => setSections(data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await api.submit(form);
      setSuccess(true);
    } catch (err) {
      console.error('Submission failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16">
        <div className="text-center">
          <div className="ornament mb-6">&#10022;</div>
          <h1 className="mb-4 font-headline text-3xl font-bold">
            Submission Received
          </h1>
          <p className="mb-8 text-ink-light">
            Thank you for your contribution. Our editorial team will review your
            submission and notify you of their decision.
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => router.push('/paper')}
              className="rounded bg-ink px-6 py-2 text-ivory hover:bg-ink-light"
            >
              Read the Paper
            </button>
            <button
              onClick={() => {
                setSuccess(false);
                setForm({ section_id: '', title: '', body: '', byline: '' });
              }}
              className="rounded border border-ink px-6 py-2 hover:bg-cream"
            >
              Submit Another
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="mb-2 font-headline text-4xl font-bold">
        Submit Content
      </h1>
      <p className="mb-8 text-ink-light">
        Share your story with the Tang Newspaper community.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="mb-1 block text-sm font-semibold">Section</label>
          <select
            value={form.section_id}
            onChange={(e) => setForm({ ...form, section_id: e.target.value })}
            required
            className="w-full rounded border border-rule-light bg-white px-3 py-2 focus:border-sepia focus:outline-none"
          >
            <option value="">Select a section...</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Headline</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            maxLength={200}
            placeholder="Your headline..."
            className="w-full rounded border border-rule-light bg-white px-3 py-2 font-headline text-xl focus:border-sepia focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Byline</label>
          <input
            type="text"
            value={form.byline}
            onChange={(e) => setForm({ ...form, byline: e.target.value })}
            required
            maxLength={100}
            placeholder="Your name..."
            className="w-full rounded border border-rule-light bg-white px-3 py-2 focus:border-sepia focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Story</label>
          <textarea
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            required
            minLength={10}
            rows={12}
            placeholder="Write your story..."
            className="w-full rounded border border-rule-light bg-white px-3 py-2 font-body leading-relaxed focus:border-sepia focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push('/paper')}
            className="text-sm text-sepia hover:underline"
          >
            &larr; Back to Paper
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded bg-ink px-8 py-2 font-semibold text-ivory transition hover:bg-ink-light disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit for Review'}
          </button>
        </div>
      </form>
    </main>
  );
}
