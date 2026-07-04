import $get from 'vanilla.js/fetch/get';
import $ready from '@head/frontstage-utils/ready';


// =====================================================================
// 用户配置区：在此增删需要监控 MR 的项目（group = 群组, repo = 仓库名）
// =====================================================================
const repos = [
  { group: 'jingyingzi-shengsheng', repo: 'mall-view-consumer' },
  { group: 'jingyingzi-shengsheng', repo: 'mall-view-platform' },
  { group: 'xiaoheng-shanghai-front', repo: 'xuanwu-android-yxh' },
];
// =====================================================================

const TIME_PICTURE = '[M01]-[D01] [H01]:[m01]';

const expression = `$append([], $map($, function($v) {
  {
    "iid": $v.iid,
    "title": $v.title,
    "state": $v.state,
    "url": $v.web_url,
    "author": $substringBefore($v.author.name, "（"),
    "sourceBranch": $v.source_branch,
    "targetBranch": $v.target_branch,
    "createdAt": $fromMillis($toMillis($v.created_at), '${TIME_PICTURE}'),
    "updatedAt": $fromMillis($toMillis($v.updated_at), '${TIME_PICTURE}')
  }
}))`;


function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


$ready(async (Ajv, jsonata, rxjs) => {
  // console.log(Ajv);
  // console.log(jsonata);
  // console.log(rxjs);

  const backstage = window.backstage;

  const transformer = jsonata(expression);

  backstage.route('GET', '/repos/:owner/:project/merge-requests', async (ctx, next) => {
    const projectId = encodeURIComponent(`${ctx.params.owner}/${ctx.params.project}`);
    const endpoint = `/api/v4/projects/${projectId}/merge_requests`;

    const data = await $get(endpoint, ctx.request.query);
    const picked = await transformer.evaluate(data);
    // console.log(JSON.stringify(picked));
    ctx.body = { status: 200, data: picked };
    next();
  });

  backstage.onClick(async () => {
    const results = await Promise.all(repos.map(async ({ group, repo }) => {
      const { data } = await window.backstage.verb(
        'GET',
        `/repos/${group}/${repo}/merge-requests`,
        { state: 'opened' },
        {},
      );
      return data.map((mr) => ({ ...mr, repo }));
    }));

    const merged = results.flat();

    const rows = merged.map((mr) => `
      <tr>
        <td>${escapeHtml(mr.repo)}</td>
        <td>${escapeHtml(mr.iid)}</td>
        <td><a href="${escapeHtml(mr.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(mr.title)}</a></td>
        <td>${escapeHtml(mr.author)}</td>
        <td>${escapeHtml(mr.sourceBranch)}</td>
        <td>${escapeHtml(mr.targetBranch)}</td>
        <td>${escapeHtml(mr.updatedAt)}</td>
      </tr>`.trim()).join('');

    const tableHtml = `
      <table border="1" cellpadding="4" cellspacing="0" style="border-collapse:collapse;width:100%">
        <thead>
          <tr>
            <th>Repo</th>
            <th>IID</th>
            <th>Title</th>
            <th>Author</th>
            <th>Source Branch</th>
            <th>Target Branch</th>
            <th>Updated At</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`.trim();

    window.backstage.drawer(tableHtml);
  });
}, ['ajv', 'jsonata', 'rxjs']);
