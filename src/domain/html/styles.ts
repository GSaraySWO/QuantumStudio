/** CSS estático de la aplicación generada (mobile first, puntos de quiebre 768 y 1024; Req 10.6). */

const DEFAULT_ACCENT = '#1d4ed8'

/** Solo se acepta `#rrggbb`; cualquier otro valor usa el color por defecto. */
export function safeAccent(accent: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : DEFAULT_ACCENT
}

export function buildStyles(accent: string): string {
  return `:root{--accent:${safeAccent(accent)};--bg:#f6f7f9;--surface:#fff;--text:#1f2937;--muted:#4b5563;--border:#d1d5db}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--text);line-height:1.5}
.mock-banner{background:#fef3c7;color:#78350f;border-bottom:1px solid #f59e0b;padding:.5rem 1rem;font-size:.875rem;text-align:center}
.app-header{background:var(--accent);color:#fff;padding:1rem}
.app-header h1{margin:0;font-size:1.25rem;overflow-wrap:anywhere}
.app-header p{margin:.25rem 0 0;font-size:.875rem;overflow-wrap:anywhere}
.app-nav{display:flex;gap:.5rem;overflow-x:auto;padding:.5rem 1rem;background:var(--surface);border-bottom:1px solid var(--border)}
.app-nav button{flex:0 0 auto;border:1px solid var(--border);background:var(--surface);color:var(--text);padding:.5rem .75rem;border-radius:.375rem;font:inherit;cursor:pointer;min-height:2.75rem}
.app-nav button[aria-current="page"]{background:var(--accent);border-color:var(--accent);color:#fff}
main{padding:1rem;max-width:72rem;margin:0 auto}
.view[hidden]{display:none}
.view h2{margin:0 0 .25rem;font-size:1.125rem;overflow-wrap:anywhere}
.view .lead{margin:0 0 1rem;color:var(--muted)}
.kpis,.cards{display:grid;grid-template-columns:1fr;gap:.75rem;margin-bottom:1rem}
.kpi,.card{background:var(--surface);border:1px solid var(--border);border-radius:.5rem;padding:1rem;overflow-wrap:anywhere}
.kpi-value{font-size:1.5rem;font-weight:700;color:var(--accent)}
.kpi-label,.card p{margin:0;color:var(--muted);font-size:.875rem}
.card h3{margin:0 0 .25rem;font-size:1rem}
.badge{display:inline-block;margin-top:.5rem;padding:.125rem .5rem;border-radius:999px;background:#e5e7eb;font-size:.75rem}
.toolbar{display:grid;grid-template-columns:1fr;gap:.5rem;margin-bottom:.75rem}
label{display:block;font-size:.875rem;font-weight:600;margin-bottom:.25rem}
input,select{width:100%;min-height:2.75rem;padding:.5rem;border:1px solid var(--border);border-radius:.375rem;font:inherit;background:var(--surface);color:var(--text)}
button.primary{min-height:2.75rem;padding:.5rem 1rem;border:0;border-radius:.375rem;background:var(--accent);color:#fff;font:inherit;cursor:pointer}
.table-wrap{overflow-x:auto;background:var(--surface);border:1px solid var(--border);border-radius:.5rem}
table{border-collapse:collapse;width:100%;min-width:30rem}
th,td{padding:.5rem .75rem;text-align:left;border-bottom:1px solid var(--border);overflow-wrap:anywhere}
th button{all:unset;cursor:pointer;font-weight:700}
th button:focus-visible,.app-nav button:focus-visible,button.primary:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #111827;outline-offset:2px}
.count{margin:.5rem 0;color:var(--muted);font-size:.875rem}
.form{display:grid;grid-template-columns:1fr;gap:.75rem;max-width:32rem}
.field-error{color:#b91c1c;font-size:.875rem;margin:.25rem 0 0}
.status{color:#166534;margin-top:.5rem}
.list{margin:0;padding-left:1.25rem}
@media (min-width:768px){
.app-header{padding:1.25rem 2rem}.app-header h1{font-size:1.5rem}
.app-nav{padding:.5rem 2rem}main{padding:1.5rem 2rem}
.kpis,.cards{grid-template-columns:repeat(2,1fr)}
.toolbar{grid-template-columns:2fr 1fr 1fr}
}
@media (min-width:1024px){
.kpis{grid-template-columns:repeat(4,1fr)}
.cards{grid-template-columns:repeat(3,1fr)}
}
`
}