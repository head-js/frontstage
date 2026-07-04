// ==UserScript==
// @name        frontstage - gitlab.com
// @namespace   https://lisite.de
// @updateURL   TODO
// @downloadURL TODO
// @version     0.1.1
// @description Frontstage
// @author      hbrls
// @match       https://gitlab.yingxiaohua.com/*
// @icon        data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEKLAAAAAABAAEAAAICTAEA0w==
// @grant       none
// @run-at      document-idle
// @sandbox     raw
// @unwrap
// ==/UserScript==
/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ 6:
/***/ ((module) => {

// 'use strict';

// require('core-js/modules/es.object.to-string.js');
// require('core-js/modules/es.promise.js');
// require('core-js/modules/es.array.join.js');
// require('core-js/modules/es.array.map.js');
// require('core-js/modules/es.object.keys.js');

function _url(endpoint, query) {
  var esc = encodeURIComponent;
  var keys = Object.keys(query);
  var url = endpoint;
  if (keys.length > 0) {
    url += '?' + keys.map(function (k) {
      // eslint-disable-line prefer-template
      var value = query[k];
      if (value === null || value === '') {
        return '';
      } else {
        return esc(k) + '=' + esc(value); // eslint-disable-line prefer-template
      }
    }).join('&');
  }
  return url;
}

function _headers(headers) {
  var headers2 = new Headers(headers);
  headers2.append('Accept', 'application/json');
  headers2.append('Content-Type', 'application/json');
  return headers2;
}

function _fetch(method, headers, options) {
  return {
    method: method,
    headers: headers,
    credentials: options.credentials || 'same-origin'
  };
}

function _then(resolve, reject) {
  return function (resp) {
    var status = resp.status;
    if (resp.ok) {
      resp.text().then(function (t) {
        resolve(t ? JSON.parse(t) : {
          status: status
        });
      });
    } else {
      resp.text().then(function (t) {
        reject(t ? JSON.parse(t) : {
          status: status
        });
      });
    }
  };
}

function _catch(resolve, reject) {
  return function (err) {
    reject(err);
  };
}

function get(endpoint) {
  var query = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  var headers = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
  var options = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
  var url = _url(endpoint, query);
  var headers2 = _headers(headers);
  return new Promise(function (resolve, reject) {
    fetch(url, _fetch('GET', headers2, options)).then(_then(resolve, reject))["catch"](_catch(resolve, reject));
  });
}

module.exports = get;


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be in strict mode.
(() => {
"use strict";

// EXTERNAL MODULE: ./node_modules/.pnpm/vanilla.js@0.2.11/node_modules/vanilla.js/fetch/get.js
var get = __webpack_require__(6);
var get_default = /*#__PURE__*/__webpack_require__.n(get);
;// CONCATENATED MODULE: ../utils/src/ready.js
const SOURCE = '@head/backstage';


async function importFromBackstageVendors(vendors) {
  const loaded = [];
  for (let i = 0; i < vendors.length; i += 1) {
    const v = vendors[i];
    switch (v) {
      case 'ajv':
        const { default: ajv } = (await __backstagevendors__.get('./ajv'))();
        loaded.push(ajv);
        break;
      case 'jsonata':
        const { default: jsonata } = (await __backstagevendors__.get('./jsonata'))();
        loaded.push(jsonata);
        break;
      case 'rxjs':
        const { default: rxjs } = (await __backstagevendors__.get('./rxjs'))();
        loaded.push(rxjs);
        break;
      default:
        loaded.push(null);
        break;
    }
  }
  // console.log(loaded);
  return loaded;
}


async function $ready(fn, vendors) {
  if (window.backstage && window.backstage.route) {
    const loaded = await importFromBackstageVendors(vendors);
    fn(...loaded);
  } else {
    window.addEventListener('message', async ({ /* type, source, origin */ data }) => {
      if (data.source !== SOURCE) {
        return false;
      }

      if (data.type === 'READY') {
        const loaded = await importFromBackstageVendors(vendors);
        fn(...loaded);
      }
    });
  }
}

;// CONCATENATED MODULE: ./src/gitlab.com/frontstage.js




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

    const data = await get_default()(endpoint, ctx.request.query);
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

})();

/******/ })()
;