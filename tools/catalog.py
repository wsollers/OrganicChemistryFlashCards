"""Portable SQLite catalog. Source JSON remains authoritative; annotations are local."""
import argparse
import hashlib
import json
import shutil
import sqlite3
from pathlib import Path

ROOT = Path('/work/database')

def connect(root=ROOT):
    root.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(root / 'cards.sqlite3')
    db.row_factory = sqlite3.Row
    db.executescript('''
      CREATE TABLE IF NOT EXISTS cards (
        id TEXT PRIMARY KEY, ordinal INTEGER, topic TEXT, type TEXT, front TEXT,
        back TEXT, data TEXT NOT NULL, digest TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
      CREATE TABLE IF NOT EXISTS revisions (
        id TEXT, digest TEXT, data TEXT NOT NULL, imported_at TEXT DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY(id,digest));
      CREATE TABLE IF NOT EXISTS annotations (
        id TEXT PRIMARY KEY REFERENCES cards(id), status TEXT DEFAULT 'ready', notes TEXT DEFAULT '',
        tags TEXT DEFAULT '');
      CREATE VIRTUAL TABLE IF NOT EXISTS search USING fts5(id UNINDEXED, topic, front, back, tags);
      PRAGMA user_version=1;
    ''')
    return db

def import_cards(db, root=ROOT, source=Path('/work/flashcards')):
    manifest = json.loads((source/'content/chemistry/manifest.json').read_text(encoding='utf-8'))
    cards = [card for stage in manifest['stages'] for card in json.loads((source/'content/chemistry'/stage['file']).read_text(encoding='utf-8'))]
    ids = [c['id'] for c in cards]
    if len(set(ids)) != len(ids):
        raise ValueError('Duplicate card IDs; import rejected')
    # Keep the exact app renderer and structures beside the database for portability.
    shutil.copytree(source/'web', root/'renderer', dirs_exist_ok=True)
    shutil.copytree(source/'content', root/'content', dirs_exist_ok=True)
    with db:
        db.execute('UPDATE cards SET active=0')
        db.execute('DELETE FROM search')
        for n, c in enumerate(cards):
            data = json.dumps(c, ensure_ascii=False, sort_keys=True)
            digest = hashlib.sha256(data.encode()).hexdigest()
            db.execute('INSERT OR IGNORE INTO revisions(id,digest,data) VALUES(?,?,?)', (c['id'],digest,data))
            db.execute('''INSERT INTO cards VALUES(?,?,?,?,?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET
              ordinal=excluded.ordinal,topic=excluded.topic,type=excluded.type,front=excluded.front,
              back=excluded.back,data=excluded.data,digest=excluded.digest,active=1''',
              (c['id'],n,c.get('topic',''),c.get('type',''),c['front'],c['back'],data,digest))
            db.execute('INSERT OR IGNORE INTO annotations(id) VALUES(?)',(c['id'],))
            local_tags = db.execute('SELECT tags FROM annotations WHERE id=?',(c['id'],)).fetchone()[0]
            db.execute('INSERT INTO search VALUES(?,?,?,?,?)', (c['id'],c.get('topic',''),c['front'],c['back'],' '.join(c.get('tags',[]))+' '+local_tags))
    print(f'Imported {len(cards)} cards; previous revisions and annotations preserved.')

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest='command',required=True)
    sub.add_parser('import'); sub.add_parser('stats')
    search=sub.add_parser('search'); search.add_argument('query')
    show=sub.add_parser('show'); show.add_argument('id')
    annotate=sub.add_parser('annotate'); annotate.add_argument('id')
    annotate.add_argument('--status',choices=['ready','needs-review','archived'])
    annotate.add_argument('--notes'); annotate.add_argument('--tags')
    sub.add_parser('backup')
    args=p.parse_args(); db=connect()
    if args.command=='import': import_cards(db)
    elif args.command=='stats':
        print(json.dumps({'active':db.execute('SELECT count(*) FROM cards WHERE active=1').fetchone()[0],
          'revisions':db.execute('SELECT count(*) FROM revisions').fetchone()[0],
          'topics':[dict(r) for r in db.execute('SELECT topic,count(*) AS cards FROM cards WHERE active=1 GROUP BY topic')]},indent=2))
    elif args.command=='search':
        # Treat input as a literal phrase rather than arbitrary FTS syntax.
        query='"'+args.query.replace('"','""')+'"'
        for row in db.execute('SELECT id,topic,front FROM search WHERE search MATCH ? LIMIT 100',(query,)):
            print(json.dumps(dict(row),ensure_ascii=False))
    elif args.command=='show':
        row=db.execute('SELECT data FROM cards WHERE id=?',(args.id,)).fetchone()
        if row is None: p.error('Unknown card ID')
        print(json.dumps(json.loads(row[0]),indent=2,ensure_ascii=False))
        print(json.dumps(dict(db.execute('SELECT * FROM annotations WHERE id=?',(args.id,)).fetchone()),indent=2))
    elif args.command=='annotate':
        if not db.execute('SELECT 1 FROM cards WHERE id=?',(args.id,)).fetchone(): p.error('Unknown card ID')
        with db:
            for field in ('status','notes','tags'):
                value=getattr(args,field)
                if value is not None: db.execute(f'UPDATE annotations SET {field}=? WHERE id=?',(value,args.id))
            if args.tags is not None:
                card=json.loads(db.execute('SELECT data FROM cards WHERE id=?',(args.id,)).fetchone()[0])
                db.execute('UPDATE search SET tags=? WHERE id=?',(' '.join(card.get('tags',[]))+' '+args.tags,args.id))
        print('Annotation saved; source card unchanged.')
    elif args.command=='backup':
        destination=ROOT/'cards.backup.sqlite3'
        with sqlite3.connect(destination) as target: db.backup(target)
        print(destination)
    db.close()

if __name__=='__main__': main()
