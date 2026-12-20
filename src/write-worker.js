// Отдельный поток для настоящего Python (Pyodide). Код ученика выполняется здесь,
// чтобы бесконечный цикл не мог подвесить страницу: поток можно просто остановить.
import { loadPyodide } from '../vendor/pyodide/pyodide.mjs';

let ready = null;
let checkJson = null;

async function boot() {
  const pyodide = await loadPyodide({ indexURL: new URL('../vendor/pyodide/', import.meta.url).href });
  const source = await (await fetch(new URL('./write_check.py', import.meta.url))).text();
  pyodide.runPython(source);
  checkJson = pyodide.globals.get('check_json');
}

self.onmessage = async ({ data }) => {
  try {
    ready ??= boot();
    await ready;
    if (data.type === 'boot') { self.postMessage({ id: data.id, type: 'ready' }); return; }
    if (data.type === 'check') {
      const result = JSON.parse(checkJson(String(data.code), JSON.stringify(data.task)));
      self.postMessage({ id: data.id, type: 'result', result });
    }
  } catch (error) {
    ready = null;
    self.postMessage({ id: data.id, type: 'error', message: String(error?.message ?? error) });
  }
};
