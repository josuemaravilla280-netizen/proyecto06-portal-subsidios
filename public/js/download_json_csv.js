async function descargarDatos(fuente ='/', fileName='datos', toCSV = false) {
    // A ver, si se recibe una string, lo tomara por identificador de una api,
    // debe recibir el json como objeto o arreglo
    // si se recibe ya stringificado, debes enviarlo con el JSON.parse, volverlo a antes
    console.log('descargando: ', fuente);
    
    try {
        const datos = typeof fuente === 'string' ? await api(fuente) : fuente;

        let contenido, tipo, nombre;

        if (toCSV) {
            const filas = Array.isArray(datos) ? datos : [datos];
            const columnas = [...new Set(filas.flatMap(Object.keys))];
            const escapar = v => {
                if (v === null || v === undefined) return '';
                const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
                return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
            };
            contenido = [
                columnas.map(escapar).join(','),
                ...filas.map(f => columnas.map(c => escapar(f[c])).join(','))
            ].join('\r\n');
            tipo = 'text/csv;charset=utf-8';
            nombre = fileName+'.csv';
        } else {
            contenido = JSON.stringify(datos, null, 2);
            tipo = 'application/json';
            nombre = fileName+'.json';
        }

        const blob = new Blob(['\uFEFF' + contenido], { type: tipo });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = nombre;
        a.click();
        URL.revokeObjectURL(url);
    } catch (error) {
        alert(error.message);
    }
};