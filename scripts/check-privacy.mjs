// Both the pre-commit hook and Actions scan the Git index. Never print matching lines.
import { execFileSync, spawnSync } from 'node:child_process';

const privatePath = /(^|\/)(?:\.cache|preview|\.env(?!\.example$)(?:\..*)?|\.envrc|\.npmrc|\.netrc|id_rsa|id_ed25519|[^/]+\.(?:pem|key|p12|pfx)|(?:credentials|secrets|local-repos|private-summary|model-totals|review-data)\.json)(?:\/|$)/i;

function report(file, reason) {
  console.error('Privacy check failed · ' + reason + ' · ' + JSON.stringify(file));
  process.exitCode = 1;
}

const index = execFileSync('git', ['ls-files', '--stage', '-z'], { encoding: 'utf8' });
for (const entry of index.split('\0').filter(Boolean)) {
  const file = entry.slice(entry.indexOf('\t') + 1);
  if (privatePath.test(file)) report(file, 'local-only path');
  if (file === 'README.md' || file.startsWith('assets/profile/')) {
    if (!entry.startsWith('100644 ') || !/^(README\.md|assets\/profile\/[a-z0-9-]+\.svg)$/.test(file)) {
      report(file, 'unexpected profile output');
    }
  }
}

// POSIX extended expressions for git grep. Public contact addresses and model labels are allowed.
const patterns = [
  ['private key', '-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY-----'],
  ['provider credential', '(gh[oprsu]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|(AKIA|ASIA)[A-Z0-9]{16}|npm_[A-Za-z0-9]{30,}|AIza[A-Za-z0-9_-]{35})'],
  ['literal credential', "(github_token|gh_token|vibe_usage_api_key|api[_-]?key|access_token|refresh_token|client_secret|password)[\"']?[[:space:]]*[:=][[:space:]]*[\"']?[a-z0-9_+/=-]{12,}|bearer[[:space:]]+[a-z0-9_.+/=-]{12,}"],
  ['authenticated URL', 'https?://[^/@[:space:]]+:[^/@[:space:]]+@|[?&](jwt|access_token|token|signature|x-amz-signature|api_key)=[a-z0-9%_.-]{12,}'],
  ['local user path', '/(Users|home)/[a-z0-9_.-]+/'],
  ['raw activity export', '"(bucketStart|sessionId|cacheCreation5mTokens|cachedInputTokens|tokenUsage|contributionCalendar)"[[:space:]]*:'],
];

for (const [reason, expression] of patterns) {
  const result = spawnSync('git', ['grep', '--cached', '-IlizE', '-e', expression, '--'], {
    encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' },
  });
  if (result.error) throw result.error;
  if (result.status === 1) continue; // No matches.
  if (result.status !== 0) throw new Error('git grep failed while checking ' + reason);
  for (const path of result.stdout.split('\0').filter(Boolean)) report(path, reason);
}
