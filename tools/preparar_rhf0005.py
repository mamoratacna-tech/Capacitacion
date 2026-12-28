"""Deriva los bloques de impresión del PDF institucional. Requiere PyMuPDF 1.26.6."""
import base64
import json
from pathlib import Path

import pymupdf as pdf

path = Path(__file__).resolve().parents[1] / 'SAMARA/ACTUALIZAR/DatosImpresionEvaluaciones.html'
templates = json.loads(path.read_bytes())
rhf = templates['direct']
# Se conserva el PDF original para poder regenerar los bloques y para clientes anteriores.
original = base64.b64decode(rhf['pdf'])
blocks = pdf.open()


def add(index, exclusions):
    with pdf.open(stream=original, filetype='pdf') as source:
        page = source[index]
        assert page.rect == pdf.Rect(0, 0, 612, 792)
        # Quitar texto fuera del bloque también en búsquedas y lectores de pantalla.
        for area in exclusions:
            page.add_redact_annot(area, fill=None)
        page.apply_redactions(graphics=0)
        page.clean_contents()
        blocks.insert_pdf(source, from_page=index, to_page=index)


# Frente sin paginación, conclusión, encabezado de continuación y cierre con firmas.
add(0, [(460, 740, 515, 756)])
add(1, [(0, 166, 612, 792)])
add(1, [(0, 111, 612, 792)])
add(1, [(0, 0, 612, 246), (461, 586, 539, 601), (50, 574, 397, 586)])
rhf['rhfFlow'] = base64.b64encode(blocks.tobytes(garbage=4, deflate=True, no_new_id=True)).decode()
path.write_text(json.dumps(templates, ensure_ascii=False, separators=(',', ':')))
