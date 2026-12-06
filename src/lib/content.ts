import { getCollection, type CollectionEntry } from 'astro:content';

import { sections, site } from '../site.config.mjs';

export type NoteEntry = CollectionEntry<'notes'>;
export type EssayEntry = CollectionEntry<'essays'>;
export type PoemEntry = CollectionEntry<'poems'>;
export type AnyEntry = NoteEntry | EssayEntry | PoemEntry;
export type SectionKey = keyof typeof sections;
export type NoteSubject = NoteEntry['data']['subject'];

export type EntryRef =
  | { section: 'notes'; entry: NoteEntry }
  | { section: 'essays'; entry: EssayEntry }
  | { section: 'poems'; entry: PoemEntry };

export interface EntrySummary {
  title: string;
  description?: string;
  date: Date;
  updated?: Date;
  tags: string[];
  url: string;
  section: SectionKey;
  subject?: NoteSubject;
  author?: string;
  form?: string;
}

export interface EntryLink {
  title: string;
  url: string;
}

export interface TagGroup {
  tag: string;
  entries: EntrySummary[];
}

export interface YearGroup {
  year: string;
  entries: EntrySummary[];
}

export interface SubjectGroup {
  subject: NoteSubject;
  label: string;
  entries: EntrySummary[];
}

function isPublished(entry: { data: { draft?: boolean } }): boolean {
  return import.meta.env.DEV || !entry.data.draft;
}

function byDateDesc(
  a: { data: { date: Date; title: string } },
  b: { data: { date: Date; title: string } },
): number {
  const time = b.data.date.valueOf() - a.data.date.valueOf();
  return time !== 0 ? time : a.data.title.localeCompare(b.data.title, 'zh-CN');
}

export async function getNotes(): Promise<NoteEntry[]> {
  const entries = await getCollection('notes');
  return entries.filter(isPublished).sort(byDateDesc);
}

export async function getEssays(): Promise<EssayEntry[]> {
  const entries = await getCollection('essays');
  return entries.filter(isPublished).sort(byDateDesc);
}

export async function getPoems(): Promise<PoemEntry[]> {
  const entries = await getCollection('poems');
  return entries.filter(isPublished).sort(byDateDesc);
}

export function entryUrl(section: SectionKey, id: string): string {
  return `/${sections[section].path}/${id}/`;
}

export function sectionLabel(section: SectionKey): string {
  return sections[section].label;
}

export function toSummary(ref: EntryRef): EntrySummary {
  const { entry } = ref;
  const base: EntrySummary = {
    title: entry.data.title,
    description: entry.data.description,
    date: entry.data.date,
    updated: entry.data.updated,
    tags: entry.data.tags,
    url: entryUrl(ref.section, entry.id),
    section: ref.section,
  };

  if (ref.section === 'notes') {
    return { ...base, subject: ref.entry.data.subject };
  }

  if (ref.section === 'poems') {
    const author = ref.entry.data.author;
    const form = (site.formLabels as Record<string, string>)[String(ref.entry.data.form)];
    const fallback = [author, form].filter(Boolean).join(' · ');

    return {
      ...base,
      description: base.description ?? fallback,
      author,
      form,
    };
  }

  return base;
}

export async function getAllEntries(): Promise<EntryRef[]> {
  const [notes, essays, poems] = await Promise.all([getNotes(), getEssays(), getPoems()]);
  const refs: EntryRef[] = [
    ...notes.map((entry): EntryRef => ({ section: 'notes', entry })),
    ...essays.map((entry): EntryRef => ({ section: 'essays', entry })),
    ...poems.map((entry): EntryRef => ({ section: 'poems', entry })),
  ];

  return refs.sort((a, b) => byDateDesc(a.entry, b.entry));
}

export async function getAllSummaries(): Promise<EntrySummary[]> {
  return (await getAllEntries()).map(toSummary);
}

export function getAdjacent<T extends { id: string }>(
  entries: T[],
  id: string,
): { prev?: T; next?: T } {
  const index = entries.findIndex((entry) => entry.id === id);
  if (index < 0) {
    return {};
  }

  return {
    prev: index > 0 ? entries[index - 1] : undefined,
    next: index < entries.length - 1 ? entries[index + 1] : undefined,
  };
}

export function toLink(section: SectionKey, entry: AnyEntry): EntryLink {
  return {
    title: entry.data.title,
    url: entryUrl(section, entry.id),
  };
}

export function groupByYear(entries: EntrySummary[]): YearGroup[] {
  const groups = new Map<string, EntrySummary[]>();

  for (const entry of entries) {
    const year = String(entry.date.getUTCFullYear());
    const list = groups.get(year) ?? [];
    list.push(entry);
    groups.set(year, list);
  }

  return [...groups.entries()]
    .map(([year, list]) => ({ year, entries: list }))
    .sort((a, b) => Number(b.year) - Number(a.year));
}

export function collectTags(entries: EntrySummary[]): TagGroup[] {
  const groups = new Map<string, EntrySummary[]>();

  for (const entry of entries) {
    for (const tag of new Set(entry.tags)) {
      const list = groups.get(tag) ?? [];
      list.push(entry);
      groups.set(tag, list);
    }
  }

  return [...groups.entries()]
    .map(([tag, list]) => ({ tag, entries: list }))
    .sort((a, b) => b.entries.length - a.entries.length || a.tag.localeCompare(b.tag, 'zh-CN'));
}

export function groupNotesBySubject(notes: NoteEntry[]): SubjectGroup[] {
  const order: NoteSubject[] = ['math', 'physics', 'other'];
  const summaries = notes.map((entry) => toSummary({ section: 'notes', entry }));

  return order
    .map((subject) => ({
      subject,
      label: (site.subjectLabels as Record<string, string>)[subject],
      entries: summaries.filter((entry) => entry.subject === subject),
    }))
    .filter((group) => group.entries.length > 0);
}
