// Copia un workflow exportado de n8n quitando cualquier valor que parezca un
// secreto (API keys, tokens, passwords) ANTES de importarlo a la instancia.
// Uso: node sanitize-workflow.js <entrada.json> <salida.json>
// Nunca imprime los valores: solo cuantos campos limpio.
const fs = require('fs');

const [input, output] = process.argv.slice(2);
const wf = JSON.parse(fs.readFileSync(input, 'utf8'));
const SECRET_NAME = /(api[_-]?key|access[_-]?key|token|secret|password|passwd|pwd|bearer)/i;
let cleaned = 0;

(function walk(node) {
  if (Array.isArray(node)) return node.forEach(walk);
  if (node && typeof node === 'object') {
    // Forma de los nodos "Set": { name: 'openweather_api_key', value: '...' }
    if (typeof node.name === 'string' && SECRET_NAME.test(node.name)
        && typeof node.value === 'string' && node.value !== '' && !node.value.startsWith('=')) {
      node.value = '';
      cleaned++;
    }
    for (const [k, v] of Object.entries(node)) {
      if (SECRET_NAME.test(k) && typeof v === 'string' && v !== '' && !v.startsWith('=')) {
        node[k] = '';
        cleaned++;
      } else {
        walk(v);
      }
    }
  }
})(wf);

wf.active = false; // se importa siempre apagado
fs.writeFileSync(output, JSON.stringify(wf));
console.log(`workflow saneado: ${cleaned} campo(s) sensible(s) vaciado(s); active=false`);
