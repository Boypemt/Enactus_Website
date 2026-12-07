import fs from 'node:fs/promises';
import path from 'node:path';

import { outputDir, rawDir } from './paths';
import type { Issue, PageResult, ProjectRun, Report } from './types';

async function readProjectRuns(): Promise<ProjectRun[]> {
  let names: string[];
  try {
    names = await fs.readdir(rawDir);
  } catch {
    return [];
  }

  const runs: ProjectRun[] = [];
  for (const name of names.filter((n) => n.endsWith('.json')).sort()) {
    const raw = await fs.readFile(path.join(rawDir, name), 'utf8');
    runs.push(JSON.parse(raw) as ProjectRun);
  }
  return runs;
}

function summarise(runs: ProjectRun[]): Report {
  const perCheck: Report['perCheck'] = {};
  let errorCount = 0;
  let warningCount = 0;

  const routes = new Set<string>();
  let pagesChecked = 0;

  for (const run of runs) {
    for (const page of run.pages) {
      pagesChecked += 1;
      routes.add(page.route);
      for (const issue of page.issues) {
        perCheck[issue.check] ??= { errors: 0, warnings: 0 };
        if (issue.severity === 'error') {
          perCheck[issue.check].errors += 1;
          errorCount += 1;
        } else {
          perCheck[issue.check].warnings += 1;
          warningCount += 1;
        }
      }
    }
  }

  return {
    baseURL: runs[0]?.baseURL ?? process.env.BASE_URL ?? 'http://localhost:4321',
    generatedAt: new Date().toISOString(),
    pagesChecked,
    routesChecked: routes.size,
    errorCount,
    warningCount,
    perCheck,
    projects: runs,
  };
}

function issueLine(issue: Issue): string {
  const mark = issue.severity === 'error' ? '**error**' : 'warning';
  const where = issue.selector ? ` — \`${issue.selector}\`` : '';
  return `- ${mark} \`${issue.check}\`: ${issue.message}${where}`;
}

function pageHeading(page: PageResult): string {
  const shot = page.screenshot ? ` — [screenshot](${page.screenshot})` : '';
  return `### \`${page.route}\` — ${page.project}${shot}`;
}

function renderMarkdown(report: Report): string {
  const lines: string[] = [];
  const failing: PageResult[] = [];
  const warning: PageResult[] = [];
  const passing: PageResult[] = [];

  for (const run of report.projects) {
    for (const page of run.pages) {
      if (page.issues.some((i) => i.severity === 'error')) failing.push(page);
      else if (page.issues.length > 0) warning.push(page);
      else passing.push(page);
    }
  }

  lines.push('# Site check report', '');
  lines.push(
    report.errorCount === 0
      ? `✅ **No errors.** ${report.pagesChecked} page checks across ${report.routesChecked} routes.`
      : `❌ **${report.errorCount} error${report.errorCount === 1 ? '' : 's'}** across ${report.pagesChecked} page checks (${report.routesChecked} routes).`,
  );
  if (report.warningCount > 0) {
    lines.push(
      '',
      `⚠️ ${report.warningCount} warning${report.warningCount === 1 ? '' : 's'}.`,
    );
  }
  lines.push(
    '',
    `- Base URL: \`${report.baseURL}\``,
    `- Generated: ${report.generatedAt}`,
    `- Projects: ${report.projects.map((p) => p.project).join(', ') || 'none'}`,
    `- Screenshots: \`site-check/screenshots/<project>/<route>.png\``,
    '',
  );

  const checkNames = Object.keys(report.perCheck).sort();
  if (checkNames.length > 0) {
    lines.push(
      '## Per check',
      '',
      '| Check | Errors | Warnings |',
      '| --- | --- | --- |',
    );
    for (const name of checkNames) {
      const row = report.perCheck[name];
      lines.push(`| \`${name}\` | ${row.errors} | ${row.warnings} |`);
    }
    lines.push('');
  }

  if (failing.length > 0) {
    lines.push('## Pages with errors', '');
    for (const page of failing) {
      lines.push(pageHeading(page), '');
      for (const issue of page.issues) lines.push(issueLine(issue));
      lines.push('');
    }
  }

  if (warning.length > 0) {
    lines.push('## Pages with warnings only', '');
    for (const page of warning) {
      lines.push(pageHeading(page), '');
      for (const issue of page.issues) lines.push(issueLine(issue));
      lines.push('');
    }
  }

  if (passing.length > 0) {
    lines.push('## Pages with no issues', '');
    for (const page of passing) {
      lines.push(
        `- \`${page.route}\` (${page.project}) — status ${page.status ?? '?'}, lang \`${page.lang ?? '?'}\`, title “${page.title ?? ''}”`,
      );
    }
    lines.push('');
  }

  const skipped = report.projects.flatMap((p) => p.skipped);
  if (skipped.length > 0) {
    lines.push(
      '## Not visited (page cap reached)',
      '',
      ...skipped.map((route) => `- \`${route}\``),
      '',
    );
  }

  return lines.join('\n');
}

/** Merge the per-project raw files into site-check/report.json and report.md. */
export async function writeReport(): Promise<Report> {
  const runs = await readProjectRuns();
  const report = summarise(runs);

  await fs.mkdir(outputDir, { recursive: true });
  await fs.writeFile(
    path.join(outputDir, 'report.json'),
    `${JSON.stringify(report, null, 2)}\n`,
    'utf8',
  );
  await fs.writeFile(
    path.join(outputDir, 'report.md'),
    `${renderMarkdown(report)}\n`,
    'utf8',
  );

  return report;
}
