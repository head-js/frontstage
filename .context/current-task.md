# Jira 浏览器只读接口设计

> updated_by: HBR - GPT-5.5
> updated_at: 2026-08-20 11:39:14

## 就绪结论

- 模式：执行（仅写入设计文档，不实现业务代码）。
- 状态：设计边界明确，具备进入后续实现的条件。
- 已验证事实：在已登录的企业自部署 Jira 页面中，同源请求可复用浏览器会话；`GET /jira/rest/api/2/issue/YXH-6491` 返回 HTTP 200；使用 `GET /jira/rest/api/2/search` 并传入引用已保存 Filter 的 JQL 也返回 HTTP 200。
- 实现授权：本任务只授权覆盖本文件并删除 `.context` 下其他历史文件；业务代码修改留待后续任务。

## 目标

在 `frontstage` 中新增 Jira host 包，提供两个只读内部路由：

```text
GET /issues/:issueId
GET /filters/:filterId/issues
```

调用方通过 `window.backstage.verb` 使用这两个路由。业务脚本运行在 Jira 页面主世界中，以同源相对 URL 调用 Jira REST API，并复用当前浏览器的 Jira 登录会话。

## 非目标

- 不设计或实现任意 JQL 拼装能力。
- 不研究除保存 Filter 以外的 Issue 列表能力。
- 不创建、修改、删除 Issue 或 Filter。
- 不实现 Basic Auth、Personal Access Token、OAuth 或账号密码登录。
- 不规范化、重命名或二次建模 Jira 字段。
- 不实现 UI、drawer、缓存、自动重试、数据持久化或跨 Jira 实例调用。

## 实现落点

后续实现新增以下文件，结构参考 `packages/gitlab.com`：

```text
packages/jira.com/package.json
packages/jira.com/webpack.config.js
packages/jira.com/src/jira.com/frontstage.js
```

`webpack.config.js` 中的服务名使用 `jira.com`，页面匹配范围使用当前已验证的 Jira 地址：

```text
https://infra-inner.yingxiaohua.com/jira/*
```

域名或 Jira context path 变化时，只调整站点匹配配置和统一的 API 基础路径，不改变内部路由契约。

## 核心决策

### 注入与鉴权

- 使用现有 `@head/frontstage-utils/ready` 等待 `window.backstage` 可用。
- 业务请求在 Jira 页面内发出，使用相对 URL 和 `credentials: 'same-origin'`，由浏览器自动携带 Jira 会话 Cookie。
- 不在源码、请求参数、Console 或错误日志中保存或输出 Cookie、密码、令牌等凭证。

### 数据访问

- 请求方法始终为 `GET`。
- Jira API 基础路径固定为 `/jira/rest/api/2`。
- 使用 `vanilla.js/fetch/get`，与现有 GitLab host 包保持一致。
- 返回 Jira 原始 JSON 数据；内部路由只增加现有约定的 `{ status: 200, data }` 外层结构。

### 保存 Filter

- Filter 的复杂查询条件由用户在 Jira 中维护。
- 调用侧只配置数字 `filterId`，内部通过 JQL `filter = <filterId>` 引用保存的 Filter。
- 使用 Filter ID，不使用名称，避免重名及改名影响。
- Filter 内容在 Jira 中更新后，调用代码无需修改。

## 接口设计

### 读取指定 Issue

内部接口：

```http
GET /issues/:issueId
```

参数：

| 参数 | 位置 | 约束 | 说明 |
|---|---|---|---|
| `issueId` | path | 必填，进行单次 `encodeURIComponent` 编码 | 同时接受 Jira 数字 ID 和 `YXH-6491` 形式的 Issue Key |

上游映射：

```http
GET /jira/rest/api/2/issue/:issueId
Accept: application/json
```

成功响应：

```json
{
  "status": 200,
  "data": {
    "id": "10000",
    "key": "YXH-6491",
    "self": "https://infra-inner.yingxiaohua.com/jira/rest/api/2/issue/10000",
    "fields": {}
  }
}
```

实现轮廓：

```js
backstage.route('GET', '/issues/:issueId', async (ctx, next) => {
  const issueId = encodeURIComponent(ctx.params.issueId);
  const data = await $get(`/jira/rest/api/2/issue/${issueId}`);
  ctx.body = { status: 200, data };
  next();
});
```

### 按保存 Filter 查询 Issues

内部接口：

```http
GET /filters/:filterId/issues
```

参数：

| 参数 | 位置 | 约束 | 默认值 | 说明 |
|---|---|---|---|---|
| `filterId` | path | 必填，仅允许十进制数字 | 无 | Jira 保存 Filter 的 ID |
| `startAt` | query | 可选，非负整数 | `0` | 分页起始位置 |
| `maxResults` | query | 可选，正整数 | `50` | 单页期望条数，最终上限由 Jira 决定 |
| `fields` | query | 可选，逗号分隔字段名 | Jira Search API 默认值 | 控制返回字段，路由不解析字段语义 |

上游映射：

```http
GET /jira/rest/api/2/search?jql=filter%20%3D%2012345&startAt=0&maxResults=50
Accept: application/json
```

`jql` 必须由路由根据通过数字校验的 `filterId` 生成，不接受调用方传入任意 JQL。`fields` 仅在调用方显式传入时转发，避免用 `undefined` 生成无效查询参数。

成功响应：

```json
{
  "status": 200,
  "data": {
    "startAt": 0,
    "maxResults": 50,
    "total": 1,
    "issues": [
      {
        "id": "10000",
        "key": "YXH-6491",
        "fields": {}
      }
    ]
  }
}
```

实现轮廓：

```js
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

  const data = await $get('/jira/rest/api/2/search', query);
  ctx.body = { status: 200, data };
  next();
});
```

## 错误边界

- `400`：Filter ID 不合法、保存的 Filter 不存在或不可见、JQL 校验失败、分页参数不合法。
- `401`：Jira 登录会话不存在或已过期；用户重新登录 Jira 后重试。
- `403`：当前用户没有访问接口、Filter 或相关 Issue 的权限。
- `404`：Issue 不存在、Issue 对当前用户不可见，或 Jira context path 配置错误。
- 返回 `text/html`：通常表示请求未进入 Jira REST API，而是被反向代理、登录页或 SSO 页面处理，应优先检查 `/jira` context path 和重定向。

路由不得把 Jira 失败响应包装成成功结果，也不得因错误打印完整请求头或 Cookie。具体错误传递形式沿用现有 `backstage.route` 和 `$get` 的拒绝语义，不在本期引入新的全局错误模型。

## 调用示例

读取单个 Issue：

```js
const result = await window.backstage.verb(
  'GET',
  '/issues/YXH-6491',
  {},
  {},
);
```

按保存 Filter 查询第一页：

```js
const result = await window.backstage.verb(
  'GET',
  '/filters/12345/issues',
  {
    startAt: 0,
    maxResults: 50,
    fields: 'summary,status,assignee,reporter,priority,updated',
  },
  {},
);
```

## 实施步骤

1. 参考 `packages/gitlab.com` 创建 `packages/jira.com` 的包结构和构建配置。
2. 在 `frontstage.js` 中定义统一常量 `JIRA_API_BASE = '/jira/rest/api/2'`。
3. 在 `$ready` 回调中注册 `GET /issues/:issueId`。
4. 注册 `GET /filters/:filterId/issues`，校验 Filter ID 并组装固定形式的 JQL。
5. 构建 `packages/jira.com`，确认产物位于 `dist/jira.com/frontstage.js`。
6. 在已登录的 Jira 页面中通过 `window.backstage.verb` 完成人工端到端验收。

## 验收标准

### 代码级验收

- `packages/jira.com` 可独立完成生产构建。
- 仅注册两个需求内的 GET 路由，不存在 POST、PUT、PATCH 或 DELETE 请求。
- 源码不包含 Cookie、密码、令牌或 Authorization 凭证明文。
- Issue ID/Key 进行单次路径编码；Filter ID 在进入 JQL 前通过纯数字校验。
- Filter 路由不接受任意 JQL，只接受分页和字段裁剪参数。

### 浏览器端验收

- `GET /issues/YXH-6491` 经内部路由调用后返回 `status: 200`，且 `data.key` 为 `YXH-6491`。
- 使用一个当前用户可访问的保存 Filter ID 调用 `GET /filters/:filterId/issues` 后返回 `status: 200`，且 `data` 包含 `startAt`、`maxResults`、`total`、`issues`。
- Filter 查询结果与 Jira 页面执行同一个保存 Filter 时的可见结果一致。
- Network 面板确认上游请求分别为 `/jira/rest/api/2/issue/...` 和 `/jira/rest/api/2/search?...`，请求方法均为 GET。
- 浏览器 Console 和源码中不存在认证凭证明文。

## 剩余风险

- 保存 Filter 的共享范围和 Issue 浏览权限会影响不同用户看到的结果；这是 Jira 权限语义，不由路由绕过。
- Jira Search API 强制分页；调用方需要根据 `startAt`、`maxResults` 和 `total` 决定是否继续取下一页。
- 当前方案依赖 `/jira` context path。若未来内部域名或部署路径变化，必须同步调整站点匹配和 `JIRA_API_BASE`。
- 当前只验证了浏览器直接调用 Jira API 返回 200；通过新增 `packages/jira.com` 路由的完整链路需在实现后再次人工验收。
