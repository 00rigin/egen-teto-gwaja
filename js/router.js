const DEFAULT_ROUTE = '#/intro';

function parseHash(rawHash) {
  const hash = rawHash || DEFAULT_ROUTE;
  const [pathPart, queryPart = ''] = hash.split('?');
  const params = {};
  if (queryPart) {
    for (const pair of queryPart.split('&')) {
      if (!pair) continue;
      const [key, value = ''] = pair.split('=');
      params[decodeURIComponent(key)] = decodeURIComponent(value);
    }
  }
  return { path: pathPart, params };
}

export class Router {
  constructor(routes, rootEl) {
    this.routes = routes;
    this.rootEl = rootEl;
    this._onChange = this._onChange.bind(this);
  }

  start() {
    window.addEventListener('hashchange', this._onChange);
    if (!window.location.hash) {
      window.location.hash = DEFAULT_ROUTE;
      return;
    }
    this._render();
  }

  navigate(hash) {
    if (window.location.hash === hash) {
      this._render();
      return;
    }
    window.location.hash = hash;
  }

  _onChange() {
    this._render();
  }

  _render() {
    const { path, params } = parseHash(window.location.hash);
    const handler = this.routes[path] || this.routes[DEFAULT_ROUTE];
    this.rootEl.innerHTML = '';
    handler({ root: this.rootEl, params, navigate: (h) => this.navigate(h) });
  }
}
