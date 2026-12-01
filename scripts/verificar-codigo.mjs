// Verifica que los fragmentos de código de la presentación (src/presentacion/datos/codigo.json)
// sigan siendo iguales al código real de los dos repositorios.
//
//   npm run verificar-codigo              → avisa qué fragmentos quedaron viejos
//   npm run verificar-codigo -- --arreglar → corrige los que solo se movieron de línea
//
// Los fragmentos cuyo contenido cambió hay que actualizarlos a mano (o volver a copiarlos).
// Se asume que ProgWeb está al lado de este repo (../ProgramacionWeb); si no, usar PROGWEB_DIR.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ_REACT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPOS = {
    'Pweb-React': RAIZ_REACT,
    ProgWeb: process.env.PROGWEB_DIR || path.resolve(RAIZ_REACT, '..', 'ProgramacionWeb'),
};
const ARCHIVO = path.join(RAIZ_REACT, 'src/presentacion/datos/codigo.json');
const arreglar = process.argv.includes('--arreglar');

const crudo = fs.readFileSync(ARCHIVO, 'utf8');
const codigo = JSON.parse(crudo);
let viejos = 0;
let arreglados = 0;

// ¿Están estas líneas tal cual a partir de la línea "desde"?
const coincide = (real, lineas, desde) => lineas.every((linea, i) => real[desde - 1 + i] === linea);

for (const [id, fragmento] of Object.entries(codigo)) {
    const ruta = path.join(REPOS[fragmento.repo], fragmento.archivo);
    if (!fs.existsSync(ruta)) {
        console.log(`✗ ${id}: no existe ${fragmento.repo}/${fragmento.archivo}`);
        viejos++;
        continue;
    }
    const real = fs.readFileSync(ruta, 'utf8').replace(/\r\n/g, '\n').split('\n');

    for (const bloque of fragmento.bloques) {
        if (coincide(real, bloque.lineas, bloque.desde)) continue;

        // ¿Está el mismo bloque más arriba o más abajo?
        const nuevoDesde = real.findIndex((_, i) => coincide(real, bloque.lineas, i + 1)) + 1;
        if (nuevoDesde > 0 && arreglar) {
            const corrimiento = nuevoDesde - bloque.desde;
            const hasta = bloque.desde + bloque.lineas.length - 1;
            // las líneas resaltadas de este bloque se corren lo mismo
            fragmento.resaltar = (fragmento.resaltar || []).map((n) => (n >= bloque.desde && n <= hasta ? n + corrimiento : n));
            bloque.desde = nuevoDesde;
            arreglados++;
            console.log(`✓ ${id}: se movió a la línea ${nuevoDesde} (arreglado)`);
        } else if (nuevoDesde > 0) {
            viejos++;
            console.log(`• ${id}: se movió de la línea ${bloque.desde} a la ${nuevoDesde} (se arregla con --arreglar)`);
        } else {
            viejos++;
            console.log(`✗ ${id}: cambió el código en ${fragmento.repo}/${fragmento.archivo}:${bloque.desde} (actualizarlo a mano)`);
        }
    }
}

if (arreglados > 0) {
    fs.writeFileSync(ARCHIVO, JSON.stringify(codigo, null, 2) + (crudo.endsWith('\n') ? '\n' : ''));
}
console.log(viejos === 0 ? `Los ${Object.keys(codigo).length} fragmentos coinciden con el código real.` : `${viejos} fragmento(s) para revisar.`);
process.exit(viejos === 0 ? 0 : 1);
