// ==UserScript==
// @name        frontstage - jira.com
// @namespace   https://lisite.de
// @updateURL   TODO
// @downloadURL TODO
// @version     0.1.0
// @description Frontstage
// @author      hbrls
// @match       https://atlassian.net/jira/*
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

;// CONCATENATED MODULE: ./src/jira.com/frontstage.js




const JIRA_API_BASE = '/jira/rest/api/2';


$ready(async () => {
  const backstage = window.backstage;

  backstage.route('GET', '/issues/:issueId', async (ctx, next) => {
    const issueId = encodeURIComponent(ctx.params.issueId);

    const data = await get_default()(`${JIRA_API_BASE}/issue/${issueId}`);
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

    const data = await get_default()(`${JIRA_API_BASE}/search`, query);
    ctx.body = { status: 200, data };
    next();
  });
}, []);

})();

/******/ })()
;