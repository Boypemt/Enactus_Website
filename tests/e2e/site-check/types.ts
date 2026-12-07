/** How badly a finding should be taken. Only `error` fails the run. */
export type Severity = 'error' | 'warning';

/** The named checks the crawler runs, so the report can summarise per check. */
export type CheckName =
  | 'status'
  | 'console'
  | 'page-error'
  | 'failed-request'
  | 'h1'
  | 'html-lang'
  | 'title'
  | 'img-alt'
  | 'overflow'
  | 'broken-link'
  | 'axe'
  | 'leftover-text'
  | 'crawl';

export interface Issue {
  check: CheckName;
  severity: Severity;
  message: string;
  /** A CSS selector, when the finding points at one element. */
  selector?: string;
}

export interface PageResult {
  /** The route as crawled, e.g. `/` or `/en/about`. */
  route: string;
  project: string;
  status: number | null;
  title: string | null;
  lang: string | null;
  /** Path of the saved screenshot, relative to the site-check folder. */
  screenshot: string | null;
  issues: Issue[];
}

export interface ProjectRun {
  project: string;
  baseURL: string;
  startedAt: string;
  finishedAt: string;
  pages: PageResult[];
  /** Routes the crawler never reached because it hit the page cap. */
  skipped: string[];
}

export interface Report {
  baseURL: string;
  generatedAt: string;
  pagesChecked: number;
  routesChecked: number;
  errorCount: number;
  warningCount: number;
  perCheck: Record<string, { errors: number; warnings: number }>;
  projects: ProjectRun[];
}
