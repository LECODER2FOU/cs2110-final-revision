import test from 'node:test';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {promisify} from 'node:util';

const chrome = process.env.CHROME_BIN;

function verifyMobile() {
  const check = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const routes = ['home', 'sheet', 'sources', 'practice', 'missing'];
  const nav = document.querySelector('#nav');
  const toggle = document.querySelector('#menu-toggle');
  const visible = el => el.getClientRects().length > 0;
  const checkDiagrams = route => {
    for (const svg of document.querySelectorAll('main svg')) {
      if (!visible(svg)) continue;
      const bounds = svg.getBoundingClientRect();
      check(bounds.left >= 0 && bounds.right <= innerWidth + 1, `Diagram exceeds viewport: ${route}`);
      const wrapper = svg.closest('.diagram-scroll');
      check(wrapper.scrollWidth <= wrapper.clientWidth, `Diagram requires scrolling: ${route}`);
      for (const label of svg.querySelectorAll('text')) {
        const text = label.getBoundingClientRect();
        check(text.left >= bounds.left - 1 && text.right <= bounds.right + 1, `Diagram label exceeds its box: ${route}`);
      }
    }
  };
  const navigate = hash => new Promise(resolve => {
    window.addEventListener('hashchange', resolve, {once:true});
    window.location.hash = hash;
  });

  return (async () => {
    check(innerWidth === 375, 'Expected a 375px viewport');
    check(document.documentElement.scrollWidth === innerWidth, 'Home overflows');
    checkDiagrams('home');
    check(!visible(nav), 'Menu should start closed');
    toggle.click();
    check(visible(nav) && toggle.getAttribute('aria-expanded') === 'true', 'Menu should open');
    toggle.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
    check(!visible(nav) && document.activeElement === toggle, 'Escape should close the menu and restore focus');
    for (let id = 22; id <= 27; id++) {
      routes.push(`lecture/${id}`, `practice/${id}`);
      const link = document.querySelector(`.map-compact a[href="#lecture/${id}"]`);
      check(visible(link), `Missing compact map link for lecture ${id}`);
    }
    const topic = document.querySelector('[data-topic]');
    topic.click();
    for (const route of [...routes.slice(1), 'home']) {
      await navigate(route);
      check(document.documentElement.scrollWidth === innerWidth, `Page overflows: ${route}`);
      checkDiagrams(route);
    }
    check(document.querySelector('[data-topic]').checked, 'Review should persist when revisiting home');
    toggle.click();
    const changed = new Promise(resolve => window.addEventListener('hashchange', resolve, {once:true}));
    nav.querySelector('[href="#lecture/23"]').click();
    await changed;
    check(!visible(nav) && nav.querySelector('[aria-current="page"]').hash === '#lecture/23', 'Navigation should update the active link and close the menu');
    check(visible(document.querySelector('.graph-compact svg')) && !visible(document.querySelector('.graph-wide svg')), 'Phone graph should use the compact diagram');
    for (const [id, diagram, actions] of [
      [26, '#race-diagram', ['[data-action=next]', '[data-action=reset]']],
      [27, '#buffer-diagram', ['#produce', '#consume']]
    ]) {
      await navigate(`lecture/${id}`);
      const wrapper = document.querySelector(`${diagram} .diagram-compact .diagram-scroll`);
      if (id === 26) {
        const sharedHeap = document.querySelector('.invariant .diagram-compact svg[aria-label^="Both threads read and write"]');
        check(sharedHeap && visible(sharedHeap) && [...sharedHeap.querySelectorAll('text')].filter(text => text.textContent === '↕').length === 2,
          'Each thread must have a bidirectional connection to the shared array element');
      }
      for (const action of actions) {
        const before = wrapper.textContent;
        document.querySelector(action).click();
        check(document.querySelector(`${diagram} .diagram-compact .diagram-scroll`) === wrapper && wrapper.textContent !== before,
          `Lecture ${id} should update in place after ${action}`);
        checkDiagrams(`lecture/${id} after ${action}`);
      }
    }
  })();
}

test('phone layout, navigation and checklist in Chromium', {skip: !chrome && 'Set CHROME_BIN to run the browser regression'}, async t => {
  const server = createServer(async (req, res) => {
    if (req.url === '/') {
      res.setHeader('Content-Type', 'text/html');
      res.end('<!doctype html><iframe width="375" height="812" src="/site#home"></iframe>');
      return;
    }
    if (req.url === '/__test.js') {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(`await import('/app.js');(${verifyMobile.toString()})().then(() => {
        parent.document.body.dataset.mobileTest = 'passed';
      }).catch(err => {parent.document.body.dataset.mobileTest = err.message});`);
      return;
    }
    const file = ({'/site':'index.html','/app.js':'app.js','/style.css':'style.css','/algorithms.js':'algorithms.js','/content.js':'content.js','/sources.js':'sources.js'})[req.url];
    if (!file) {res.writeHead(404).end();return}
    const data = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html';
    res.setHeader('Content-Type', type);
    res.end(file === 'index.html' ? data.replace('</body>', '<script type="module" src="/__test.js"></script></body>') : data);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const {stdout} = await promisify(execFile)(chrome, [
    '--headless', '--no-sandbox', '--hide-scrollbars', '--virtual-time-budget=5000',
    '--dump-dom', `http://127.0.0.1:${server.address().port}/`
  ], {timeout:15000});
  assert.equal(stdout.match(/data-mobile-test="([^"]+)"/)?.[1], 'passed');
});
