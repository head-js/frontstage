import $get from 'vanilla.js/fetch/get';
import $ready from '@head/frontstage-utils/ready';


const JIRA_API_BASE = '/jira/rest/api/2';


$ready(async () => {
  const backstage = window.backstage;

  backstage.route('GET', '/issues/:issueId', async (ctx, next) => {
    const issueId = encodeURIComponent(ctx.params.issueId);

    const data = await $get(`${JIRA_API_BASE}/issue/${issueId}`);
    ctx.body = { status: 200, data };
    next();
  });

  backstage.route('GET', '/filters/:filterId/issues', async (ctx, next) => {
    const { filterId } = ctx.params;
    if (!/^\d+$/.test(filterId)) {
      throw new Error('filterId must be numeric');
    }

    const query = {
      jql: `filter = ${filterId}`,
      startAt: ctx.request.query.startAt || 0,
      maxResults: ctx.request.query.maxResults || 50,
    };
    if (ctx.request.query.fields) {
      query.fields = ctx.request.query.fields;
    }

    const data = await $get(`${JIRA_API_BASE}/search`, query);
    ctx.body = { status: 200, data };
    next();
  });
}, []);
