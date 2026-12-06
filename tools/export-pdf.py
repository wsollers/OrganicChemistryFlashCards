"""Print the app's actual renderers to PDF, front then back for each card."""
import argparse
import functools
import http.server
import json
import shutil
import sqlite3
import subprocess
import tempfile
import threading
from pathlib import Path

ROOT=Path('/work/database')

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--topic');p.add_argument('--exclude-archived',action='store_true')
    args=p.parse_args()
    if not (ROOT/'cards.sqlite3').exists(): p.error('Run cards import first')
    with sqlite3.connect(ROOT/'cards.sqlite3') as db:
        query='SELECT c.data FROM cards c LEFT JOIN annotations a ON c.id=a.id WHERE active=1'
        params=[]
        if args.topic:query+=' AND c.topic=?';params.append(args.topic)
        if args.exclude_archived:query+=" AND coalesce(a.status,'ready') != 'archived'"
        cards=[json.loads(r[0]) for r in db.execute(query+' ORDER BY ordinal',params)]
    if not cards:p.error('No matching cards')
    out=ROOT/'exports';out.mkdir(exist_ok=True)
    name='all-cards' if not args.topic else ''.join(c if c.isalnum() else '-' for c in args.topic).lower()
    pdf=out/(name+'.pdf')
    with tempfile.TemporaryDirectory() as scratch:
        work=Path(scratch)
        shutil.copytree(ROOT/'renderer',work/'renderer')
        shutil.copytree('/opt/flashcard-tools/node_modules/katex/dist',work/'katex')
        shutil.copy('/opt/flashcard-tools/node_modules/@dagrejs/dagre/dist/dagre.min.js',work/'dagre.js')
        shutil.copy('/opt/flashcard-tools/export-pages.mjs',work/'export-pages.mjs')
        (work/'export-cards.json').write_text(json.dumps(cards,ensure_ascii=False))
        (work/'index.html').write_text('''<!doctype html><html lang="en"><meta charset="utf-8">
<title>Organic Chemistry Flashcards</title>
<link rel="stylesheet" href="renderer/flashcards.css"><link rel="stylesheet" href="katex/katex.min.css">
<script src="katex/katex.min.js"></script><script src="katex/contrib/auto-render.min.js"></script>
<script src="katex/contrib/mhchem.min.js"></script><script src="dagre.js"></script>
<style>
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#20252b;background:white;font-family:Arial,sans-serif;--surface:white;--text:#20252b;--line:#cdd3da;--muted:#535d68;--subtle:#535d68;--accent:#176c55}
.print-page{width:794px;height:1122px;padding:38px;break-after:page;position:relative;overflow:hidden}
.print-page:last-child{break-after:auto}header{font-size:13px;margin-bottom:20px;color:#535d68}
.print-card{min-height:0;padding:24px}.card-text{font-size:20px;line-height:1.65}
figure{margin:18px 0}.chemical-svg{max-height:470px;width:100%}.source{font-size:11px;margin-top:18px;overflow-wrap:anywhere}
footer{position:absolute;bottom:25px;left:38px;right:38px;font-size:10px;color:#535d68}
.reaction-schema{break-inside:avoid}img{max-width:100%} [hidden]{display:none!important}
</style><script type="module" src="export-pages.mjs"></script><body></body></html>''')
        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self,*args):pass
        server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=work))
        thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        url=f'http://127.0.0.1:{server.server_port}/'
        base=['chromium','--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-pdf-header-footer','--virtual-time-budget=20000']
        try:
            checked=subprocess.run(base+['--dump-dom',url],capture_output=True,text=True,check=True,timeout=180)
            (out/(name+'-render.html')).write_text(checked.stdout)
            if 'data-export-status="ready"' not in checked.stdout:
                raise RuntimeError('Renderer did not pass readiness checks; inspect the exported render HTML')
            subprocess.run(base+[f'--print-to-pdf={pdf}',url],capture_output=True,check=True,timeout=240)
        finally:server.shutdown();server.server_close()
    subprocess.run(['qpdf','--check',str(pdf)],check=True)
    info=subprocess.check_output(['pdfinfo',str(pdf)],text=True)
    pages=int(next(line.split(':')[1] for line in info.splitlines() if line.startswith('Pages:')))
    if pages!=len(cards)*2:raise RuntimeError(f'Expected {len(cards)*2} pages; got {pages}')
    text=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],text=True).split('\f')
    index=[]
    for n,card in enumerate(cards):
        for offset,side in enumerate(('front','back')):
            page=n*2+offset+1
            marker=f"Card {n+1} · front" if side=='front' else f"{card['id']} · back"
            if marker not in text[page-1]:raise RuntimeError(f'Page order mismatch: {page}')
            if side=='front' and card['id'] in text[page-1]:raise RuntimeError(f'Answer-bearing ID on front: {page}')
            index.append({'page':page,'id':card['id'],'side':side,'topic':card.get('topic')})
    (out/(name+'-index.json')).write_text(json.dumps(index,indent=2))
    subprocess.run(['pdftoppm','-f','1','-l','2','-scale-to','1200','-png',str(pdf),str(out/(name+'-preview'))],check=True)
    print(f'PASS: {len(cards)} cards, {pages} pages, front/back order verified: {pdf}')

if __name__=='__main__':main()
