import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

resolver.define('ping', async () => {
  console.log('[ping] called');
  return { ok: true, ts: new Date().toISOString() };
});

resolver.define('getIssueCount', async (req) => {
  const { projectKey } = req.payload;
  console.log(`[getIssueCount] projectKey: ${projectKey}`);

  // /search/jql mới không trả total, dùng approximate-count
  const res = await api.asUser().requestJira(
    route`/rest/api/3/search/approximate-count`,
    {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ jql: `project = "${projectKey}"` }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    console.error(`[getIssueCount] error ${res.status}:`, text);
    return { total: 0, error: `HTTP ${res.status}` };
  }

  const data = await res.json();
  console.log(`[getIssueCount] response: ${JSON.stringify(data)}`);
  // approximate-count trả về { count: N }
  return { total: data.count ?? 0 };
});

resolver.define('getRecentIssues', async (req) => {
  const { projectKey } = req.payload;
  console.log(`[getRecentIssues] projectKey: ${projectKey}`);

  const res = await api.asUser().requestJira(
    route`/rest/api/3/search/jql`,
    {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jql: `project = "${projectKey}" ORDER BY created DESC`,
        maxResults: 5,
        fields: ['summary', 'status', 'priority', 'assignee', 'created'],
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    console.error(`[getRecentIssues] error ${res.status}:`, text);
    return { issues: [], error: `HTTP ${res.status}` };
  }

  const data = await res.json();
  const issues = (data.issues || []).map(i => ({
    id: i.id,
    key: i.key,
    summary: i.fields.summary,
    status: i.fields.status?.name,
    priority: i.fields.priority?.name,
    assignee: i.fields.assignee?.displayName,
    created: i.fields.created,
  }));

  console.log(`[getRecentIssues] returned ${issues.length} issues`);
  return { issues };
});

resolver.define('getTeamMembers', async (req) => {
  const { projectKey } = req.payload;
  console.log(`[getTeamMembers] projectKey: ${projectKey}`);

  // Dùng assignable/search thay vì JQL — trả tất cả users có thể assign trong project
  const res = await api.asUser().requestJira(
    route`/rest/api/3/user/assignable/search?project=${projectKey}&maxResults=50`,
    { headers: { 'Accept': 'application/json' } }
  );

  if (!res.ok) {
    const text = await res.text();
    console.error(`[getTeamMembers] error ${res.status}:`, text);
    return { members: [], error: `HTTP ${res.status}` };
  }

  const users = await res.json();
  console.log(`[getTeamMembers] assignable users count: ${users.length}`);

  const members = (Array.isArray(users) ? users : []).map(u => ({
    accountId: u.accountId,
    displayName: u.displayName,
    emailAddress: u.emailAddress || null,
    avatarUrl: u.avatarUrls?.['48x48'] || u.avatarUrls?.['32x32'] || null,
  }));

  console.log(`[getTeamMembers] returned ${members.length} members`);
  return { members };
});

export const handler = resolver.getDefinitions();
