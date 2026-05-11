import { Router } from './router.js';
import { renderIntro } from './pages/intro.js';
import { renderTest } from './pages/test.js';
import { renderResult } from './pages/result.js';

const root = document.getElementById('app');
const router = new Router(
  {
    '#/intro': renderIntro,
    '#/test': renderTest,
    '#/result': renderResult,
  },
  root,
);

router.start();
