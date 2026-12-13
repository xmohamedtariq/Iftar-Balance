const marker = 'data-workspace-link hidden';

export function renderJudgeEntry(html, workspaceUrl) {
  if (!workspaceUrl) return html;
  if (!html.includes(marker)) throw new Error('The judge page is missing its workspace link.');

  const href = ['/demo','/app'].includes(workspaceUrl) ? workspaceUrl : publicWorkspaceHref(workspaceUrl);
  return html.replace(marker, `href="${href.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`);
}

function publicWorkspaceHref(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('JUDGE_WORKSPACE_URL must be an HTTPS workspace address without credentials, query or fragment.');
  }
  return url.href;
}
