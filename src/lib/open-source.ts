import data from '../data/open-source.json';

export interface Contribution {
  project: string;
  url: string;
  about: string;
  /** ISO date of the latest contribution. */
  date: string;
  summary: string;
  items: { text: string; url: string }[];
}

/** Contributions, newest first. */
export const contributions: Contribution[] = [...(data as Contribution[])].sort((a, b) => b.date.localeCompare(a.date));

export const year = (c: Contribution) => c.date.slice(0, 4);
