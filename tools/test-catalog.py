import json
import tempfile
import unittest
from pathlib import Path
from catalog import connect, import_cards

class CatalogTest(unittest.TestCase):
    def test_reimport_preserves_notes_and_revisions(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory);source=root/'source'
            deck=source/'content/chemistry';deck.mkdir(parents=True)
            (source/'web').mkdir();(source/'web/example.svg').write_text('<svg/>')
            (deck/'manifest.json').write_text(json.dumps({'stages':[{'file':'cards.json'}]}))
            cards=[{'id':'one','front':'Methyl','back':'CH3','topic':'Groups'}]
            def save(): (deck/'cards.json').write_text(json.dumps(cards))
            save(); db=connect(root/'database')
            import_cards(db,root/'database',source)
            db.execute("UPDATE annotations SET notes='keep me', tags='test' WHERE id='one'");db.commit()
            import_cards(db,root/'database',source)
            self.assertEqual(db.execute('SELECT count(*) FROM revisions').fetchone()[0],1)
            self.assertEqual(db.execute('SELECT notes FROM annotations').fetchone()[0],'keep me')
            self.assertEqual(db.execute("SELECT count(*) FROM search WHERE search MATCH 'test'").fetchone()[0],1)
            cards[0]['back']='R-CH3';save();import_cards(db,root/'database',source)
            self.assertEqual(db.execute('SELECT count(*) FROM revisions').fetchone()[0],2)
            cards.clear();save();import_cards(db,root/'database',source)
            self.assertEqual(db.execute('SELECT active FROM cards').fetchone()[0],0)
            self.assertEqual(db.execute('SELECT count(*) FROM revisions').fetchone()[0],2)
            db.close()

if __name__=='__main__':unittest.main()
