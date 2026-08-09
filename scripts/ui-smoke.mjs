import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const proofDirectory = path.join(root, '.scratch', 'research', 'ui-smoke');
const serverPort = 26_000 + (process.pid % 1_000);
const debuggerPort = 27_000 + (process.pid % 1_000);
const baseUrl = `http://127.0.0.1:${serverPort}`;
const chromePath =
  process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profile = path.join(tmpdir(), `easing-lab-ui-smoke-${process.pid}`);
const viteCli = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const views = ['cubic', 'gsap', 'motion', 'animejs', 'three'];
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

await mkdir(proofDirectory, { recursive: true });

const server = spawn(
  process.execPath,
  [viteCli, 'preview', '--host', '127.0.0.1', '--port', String(serverPort)],
  { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }
);
const chrome = spawn(
  chromePath,
  [
    `--remote-debugging-port=${debuggerPort}`,
    `--user-data-dir=${profile}`,
    '--headless=new',
    '--disable-gpu-sandbox',
    '--no-first-run',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

let serverOutput = '';
server.stdout.on('data', (chunk) => {
  serverOutput += chunk;
});
server.stderr.on('data', (chunk) => {
  serverOutput += chunk;
});

const sleep = (milliseconds) =>
  new Promise((resolveSleep) => setTimeout(resolveSleep, milliseconds));

async function waitForHttp(url, attempts = 120) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // The production server is still starting.
    }
    await sleep(250);
  }
  throw new Error(`El preview no inició: ${url}\n${serverOutput}`);
}

async function debuggerSocketUrl(attempts = 120) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${debuggerPort}/json/list`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      // Chrome is still starting.
    }
    await sleep(250);
  }
  throw new Error('Chrome DevTools no inició.');
}

let messageId = 0;
const pending = new Map();

function send(socket, method, params = {}) {
  const id = ++messageId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolveMessage, rejectMessage) => {
    const timeout = setTimeout(() => {
      pending.delete(id);
      rejectMessage(new Error(`CDP ${method} agotó el tiempo.`));
    }, 30_000);
    pending.set(id, { rejectMessage, resolveMessage, timeout });
  });
}

async function evaluate(socket, expression) {
  const response = await send(socket, 'Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (response.exceptionDetails) {
    throw new Error(response.exceptionDetails.text ?? 'Falló la evaluación en navegador.');
  }
  return response.result?.value;
}

async function waitFor(socket, expression, timeoutMilliseconds = 30_000) {
  const deadline = Date.now() + timeoutMilliseconds;
  while (Date.now() < deadline) {
    if (await evaluate(socket, expression)) return;
    await sleep(200);
  }
  throw new Error(`Agotado esperando: ${expression}`);
}

async function setViewport(socket, viewport) {
  await send(socket, 'Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.name === 'mobile',
  });
}

async function screenshot(socket, fileName) {
  const result = await send(socket, 'Page.captureScreenshot', {
    captureBeyondViewport: false,
    format: 'png',
  });
  await writeFile(path.join(proofDirectory, fileName), Buffer.from(result.data, 'base64'));
}

const inspectPage = `(() => {
  const visible = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.visibility !== 'hidden' && style.display !== 'none' && rect.width > 0 && rect.height > 0;
  };
  const controls = [...document.querySelectorAll('button, a[href], input, select, textarea, [role="button"]')].filter(visible);
  const unlabeled = controls.filter((element) => {
    const explicit = element.getAttribute('aria-label') || element.getAttribute('aria-labelledby') || element.getAttribute('title');
    const label = element.id ? document.querySelector('label[for="' + CSS.escape(element.id) + '"]') : null;
    const wrappingLabel = element.closest('label');
    return !(explicit || label?.textContent?.trim() || wrappingLabel?.textContent?.trim() || element.textContent?.trim() || element.getAttribute('placeholder'));
  }).map((element) => element.outerHTML.slice(0, 180));
  return {
    title: document.title,
    heading: document.querySelector('h1')?.textContent?.trim() ?? '',
    hash: location.hash,
    status: document.querySelector('[role="status"]')?.textContent?.trim() ?? '',
    overflowX: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    controls: controls.length,
    unlabeled,
    canvas: document.querySelectorAll('canvas').length,
    cards: document.querySelectorAll('main button').length,
  };
})()`;

const report = {
  startedAt: new Date().toISOString(),
  pages: [],
  interactions: {},
  runtimeErrors: [],
};

let socket;
try {
  await Promise.all([waitForHttp(baseUrl), debuggerSocketUrl()]);
  socket = new WebSocket(await debuggerSocketUrl());
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener('open', resolveOpen, { once: true });
    socket.addEventListener('error', rejectOpen, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(String(event.data));
    const entry = pending.get(message.id);
    if (entry) {
      pending.delete(message.id);
      clearTimeout(entry.timeout);
      if (message.error) entry.rejectMessage(new Error(JSON.stringify(message.error)));
      else entry.resolveMessage(message.result);
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') {
      report.runtimeErrors.push(
        message.params?.exceptionDetails?.exception?.description ??
          message.params?.exceptionDetails?.text ??
          'Excepción de runtime'
      );
    }
  });

  await send(socket, 'Page.enable');
  await send(socket, 'Runtime.enable');

  for (const viewport of viewports) {
    await setViewport(socket, viewport);
    for (const view of views) {
      const viewSelector = JSON.stringify(`[data-view="${view}"]`);
      await send(socket, 'Page.navigate', {
        url: `${baseUrl}/?case=${viewport.name}-${view}#${view}`,
      });
      await waitFor(
        socket,
        `document.readyState === 'complete' && location.hash === '#${view}' && document.querySelector('[role="status"]')?.textContent?.includes('ready') && Boolean(document.querySelector(${viewSelector})) && !document.querySelector('main')?.textContent?.includes('Cargando editor')`
      );
      if (view === 'three')
        await waitFor(socket, "document.querySelectorAll('canvas').length === 1");
      await sleep(200);
      report.pages.push({ viewport, view, ...(await evaluate(socket, inspectPage)) });
      await screenshot(socket, `${viewport.name}-${view}.png`);
    }
  }

  await setViewport(socket, viewports[0]);
  await send(socket, 'Page.navigate', { url: `${baseUrl}/#cubic` });
  await waitFor(
    socket,
    "document.querySelector('[role=\"status\"]')?.textContent?.includes('ready')"
  );
  await evaluate(
    socket,
    `([...document.querySelectorAll('nav button')].find((button) => button.textContent?.trim() === 'Motion'))?.click()`
  );
  await waitFor(socket, "location.hash === '#motion'");
  report.interactions.desktopHash = await evaluate(socket, 'location.hash');

  await setViewport(socket, viewports[1]);
  await send(socket, 'Page.navigate', { url: `${baseUrl}/#animejs` });
  await waitFor(
    socket,
    'Boolean(document.querySelector(\'[aria-controls="mobile-navigation-menu"]\'))'
  );
  await evaluate(
    socket,
    'document.querySelector(\'[aria-controls="mobile-navigation-menu"]\')?.click()'
  );
  await waitFor(socket, 'Boolean(document.querySelector(\'[role="menu"]\'))');
  await evaluate(
    socket,
    `([...document.querySelectorAll('[role="menuitemradio"]')].find((button) => button.textContent?.trim() === 'Three.js'))?.click()`
  );
  await waitFor(socket, "location.hash === '#three' && Boolean(document.querySelector('canvas'))");
  report.interactions.mobileMenu = await evaluate(
    socket,
    `({ hash: location.hash, menuClosed: !document.querySelector('[role="menu"]'), canvas: document.querySelectorAll('canvas').length })`
  );
  await evaluate(
    socket,
    "document.querySelector('[data-testid=\"three-preview\"]')?.scrollIntoView({ block: 'center' })"
  );
  await sleep(300);
  report.interactions.threePreview = await evaluate(
    socket,
    `(() => {
      const rect = document.querySelector('[data-testid="three-preview"]')?.getBoundingClientRect();
      return rect ? { visible: rect.bottom > 0 && rect.top < innerHeight, width: rect.width, height: rect.height } : null;
    })()`
  );
  await screenshot(socket, 'mobile-three-preview.png');
} catch (error) {
  report.runtimeErrors.push(
    error instanceof Error ? (error.stack ?? error.message) : String(error)
  );
} finally {
  if (socket?.readyState === WebSocket.OPEN) socket.close();
  server.kill();
  chrome.kill();
  await rm(profile, { force: true, recursive: true }).catch(() => {});
}

report.finishedAt = new Date().toISOString();
report.pass =
  report.runtimeErrors.length === 0 &&
  report.pages.length === views.length * viewports.length &&
  report.pages.every(
    (page) =>
      page.title === 'Easy Easing' &&
      page.heading.includes('EASY') &&
      page.hash === `#${page.view}` &&
      page.status.includes('ready') &&
      page.overflowX <= 1 &&
      page.controls > 0 &&
      page.cards > 0 &&
      page.unlabeled.length === 0 &&
      (page.view !== 'three' || page.canvas === 1)
  ) &&
  report.interactions.desktopHash === '#motion' &&
  report.interactions.mobileMenu?.hash === '#three' &&
  report.interactions.mobileMenu?.menuClosed &&
  report.interactions.mobileMenu?.canvas === 1 &&
  report.interactions.threePreview?.visible &&
  report.interactions.threePreview?.width > 0 &&
  report.interactions.threePreview?.height > 0;

await writeFile(path.join(proofDirectory, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (!report.pass) process.exitCode = 1;
