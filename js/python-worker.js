/* Pyodide worker: Python runs away from the UI thread. */
import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v0.27.8/full/pyodide.mjs";

let pyodidePromise = null;
async function getRuntime(){
  if(!pyodidePromise) pyodidePromise = loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v0.27.8/full/"});
  return pyodidePromise;
}
self.onmessage = async (event) => {
  const data = event.data || {};
  if(data.type === "init"){
    try { await getRuntime(); self.postMessage({type:"ready"}); }
    catch(error){ self.postMessage({type:"fatal",message:String(error && error.message || error)}); }
    return;
  }
  if(data.type !== "run") return;
  try{
    const py = await getRuntime();
    py.globals.set("__algonavi_code", String(data.code || ""));
    py.globals.set("__algonavi_stdin", String(data.stdin || ""));
    const wrapper = `
import sys, io, builtins, traceback
__an_old_stdout = sys.stdout
__an_old_stderr = sys.stderr
__an_old_input = builtins.input
__an_buffer = io.StringIO()
__an_lines = iter(__algonavi_stdin.splitlines())
def __an_input(prompt=""):
    if prompt:
        print(prompt, end="")
    try:
        return next(__an_lines)
    except StopIteration:
        raise EOFError("標準入力が足りません。")
sys.stdout = __an_buffer
sys.stderr = __an_buffer
builtins.input = __an_input
__algonavi_had_error = False
try:
    exec(compile(__algonavi_code, "<AlgoNavi>", "exec"), {"__name__": "__main__"})
except BaseException:
    __algonavi_had_error = True
    traceback.print_exc()
finally:
    sys.stdout = __an_old_stdout
    sys.stderr = __an_old_stderr
    builtins.input = __an_old_input
__algonavi_result = __an_buffer.getvalue()
`;
    await py.runPythonAsync(wrapper);
    const result = py.globals.get("__algonavi_result");
    const output = result ? result.toString() : "";
    if(result && result.destroy) result.destroy();
    const hadError = Boolean(py.globals.get("__algonavi_had_error"));
    self.postMessage({type:hadError ? "error" : "result",output:output || "(出力なし)"});
  }catch(error){
    self.postMessage({type:"error",message:String(error && error.message || error)});
  }
};