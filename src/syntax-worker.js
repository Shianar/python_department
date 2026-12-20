import { loadPyodide } from '../vendor/pyodide/pyodide.mjs';
let ready;
async function boot() {
  const py = await loadPyodide({indexURL:new URL('../vendor/pyodide/',import.meta.url).href});
  for (const file of ['write_check.py','syntax_check.py']) {
    const r=await fetch(new URL(file,import.meta.url));
    if(!r.ok) throw new Error('Не загружен проверщик');
    py.runPython(await r.text());
  }
  return py.globals.get('syntax_check_json');
}
self.onmessage=async({data})=>{
  try {
    const check=await (ready??=boot());
    if(data.type==='boot') self.postMessage({id:data.id,type:'ready'});
    else self.postMessage({id:data.id,type:'result',result:JSON.parse(check(data.code,JSON.stringify(data.task)))});
  } catch(error) {ready=null;self.postMessage({id:data.id,type:'error',message:String(error?.message??error)});}
};
