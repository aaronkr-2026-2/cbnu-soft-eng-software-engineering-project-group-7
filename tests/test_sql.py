import sqlite3, pathlib, unittest, tempfile, concurrent.futures
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Guards(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); self.path=pathlib.Path(self.tmp.name)/'test.db'
        self.db=sqlite3.connect(self.path)
        for p in sorted((ROOT/'project/drizzle').glob('*.sql')): self.db.executescript(p.read_text())
        self.db.execute("INSERT INTO classes(title,class_date,start_time,capacity,status) VALUES('Class','2026-12-15','10:00',1,'published')");self.db.commit()
    def tearDown(self): self.db.close();self.tmp.cleanup()
    def book(self,email):
        with sqlite3.connect(self.path,timeout=5) as db:
            try: db.execute('INSERT INTO registrations(class_id,student_name,student_email) VALUES(1,?,?)',('Demo',email));return 'ok'
            except sqlite3.IntegrityError as e: return str(e)
    def test_concurrent_last_seat(self):
        with concurrent.futures.ThreadPoolExecutor(2) as pool: results=list(pool.map(self.book,['a@example.com','b@example.com']))
        self.assertCountEqual(results,['ok','class_full']); self.assertEqual(self.db.execute('SELECT COUNT(*) FROM registrations').fetchone()[0],1)
    def test_cancelled(self):
        self.db.execute("UPDATE classes SET status='cancelled'");self.db.commit();self.assertEqual(self.book('a@example.com'),'class_not_open')
    def test_capacity_reduction(self):
        self.db.execute('UPDATE classes SET capacity=2');self.db.commit();self.assertEqual(self.book('a@example.com'),'ok');self.assertEqual(self.book('b@example.com'),'ok')
        with self.assertRaises(sqlite3.IntegrityError): self.db.execute('UPDATE classes SET capacity=1 WHERE id=1')
    def test_duplicate(self):
        self.db.execute('UPDATE classes SET capacity=3');self.db.commit();self.assertEqual(self.book('a@example.com'),'ok');self.assertIn('UNIQUE',self.book('a@example.com'))
if __name__=='__main__': unittest.main(verbosity=2)
