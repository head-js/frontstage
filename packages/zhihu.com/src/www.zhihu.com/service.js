import $get from 'vanilla.js/fetch/get';


export async function showColumn(columnId) {
  const endpoint = `https://www.zhihu.com/api/v4/columns/${columnId}`;
  const {
    title,
    description,
    updated,
    author: { name: authorName, url_token: authorId },
  } = await $get(endpoint);

  return {
    data: { title, description, updated: updated * 1000, authorName, authorId },
  };
}


export async function listArticlesOfColumn(columnId, pageNo = 1, pageSize = 10) {
  const limit = pageSize;
  const offset = (pageNo - 1) * pageSize;
  const endpoint = `https://www.zhihu.com/api/v4/columns/${columnId}/items?limit=${limit}&offset=${offset}`;

  const { paging, data } = await $get(endpoint);
  const { totals } = paging;

  return {
    page: {
      ts: totals,
      pn: pageNo,
      ps: pageSize,
      // prev: `?pg=${pageNo}&ps=${pageSize}`,
      // next
    },
    data: data.map(({ type, id, url, title, excerpt, /* content, */ created, updated, question, created_time, updated_time }) => {
      if (type === 'answer') {
        return {
          id, url: `https://www.zhihu.com/question/${question.id}/answer/${id}`, title: question.title, excerpt, /* content, */ created: created_time * 1000, updated: updated_time * 1000,
        };
      } else {
        return {
          id, url, title, excerpt, /* content, */ created: created * 1000, updated: updated * 1000,
        };
      }
    }),
  };
}
