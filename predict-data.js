// Marked questions and scenes for the database courses. Same shape as predict-questions.js.
// sql: the recorder runs each step in SQLite and saves the tables it names.
//   steps: [line in the snippet, SQL to run (or ''), sentence, tables to show]
//   A table is a name, or [title, query]. SQL that starts with ! is expected to fail.
// check: a query to run after the steps, and what it must return.
const CRM_COURSES='CREATE TABLE courses(id INTEGER PRIMARY KEY,name TEXT);INSERT INTO courses VALUES(1,\'CSS\'),(2,\'SQL\'),(3,\'React\');';
const CRM_ENROLLMENTS='CREATE TABLE enrollments(id INTEGER PRIMARY KEY,learner TEXT,course_id INTEGER);INSERT INTO enrollments VALUES(1,\'Asha\',1),(2,\'Ravi\',1),(3,\'Meera\',2);';

predictQuestion('databases','Tables, rows, columns and keys',{
  code:`CREATE TABLE courses (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE leads (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL,
  course_id INTEGER REFERENCES courses(id)
);
INSERT INTO courses VALUES (1, 'CSS');
INSERT INTO leads VALUES (1, 'Asha', 1);
INSERT INTO leads VALUES (2, 'Ravi', 9);`,
  ask:'No course has id 9. What happens on the last line?',
  answers:['Ravi is saved with course_id 9','The database refuses the row','Ravi is saved with course_id NULL'],correct:1,
  why:['That is what would happen without REFERENCES. The foreign key makes the database check first.',
    'A foreign key must point at a row that exists. There is no course 9, so nothing is inserted.',
    'The database never changes your value to make it fit. It accepts the row or rejects it.'],
  sql:{setup:'PRAGMA foreign_keys=ON;CREATE TABLE courses(id INTEGER PRIMARY KEY,name TEXT NOT NULL);CREATE TABLE leads(id INTEGER PRIMARY KEY,name TEXT NOT NULL,course_id INTEGER REFERENCES courses(id));',
    steps:[[5,'','Two empty tables. course_id in leads must match an id in courses.',['courses','leads']],
      [10,"INSERT INTO courses VALUES(1,'CSS')",'The first course gets primary key 1.',['courses','leads']],
      [11,"INSERT INTO leads VALUES(1,'Asha',1)",'Asha points at course 1. The database looks it up and finds it.',['courses','leads']],
      [12,"!INSERT INTO leads VALUES(2,'Ravi',9)",'Ravi points at course 9. The lookup finds nothing, so the insert fails and leads stays as it was.',['courses','leads']]],
    check:['SELECT count(*) FROM leads','1']}
});
predictQuestion('databases','SELECT: reading data',{
  code:`SELECT name, status
FROM leads
WHERE status = 'NEW'
ORDER BY name
LIMIT 2;`,
  ask:'leads holds Ravi (NEW), Asha (CALLED), Meera (NEW) and Dev (NEW). Which names come back?',
  answers:['Ravi, Meera','Asha, Dev','Dev, Meera'],correct:2,
  why:['Those are the first two NEW rows as stored. ORDER BY sorts them before LIMIT cuts the list.',
    'Those are the first two names in the whole table. WHERE removes Asha before sorting.',
    'WHERE keeps three rows, ORDER BY sorts them by name, then LIMIT takes the first two.'],
  sql:{setup:"CREATE TABLE leads(name TEXT,status TEXT);INSERT INTO leads VALUES('Ravi','NEW'),('Asha','CALLED'),('Meera','NEW'),('Dev','NEW');",
    steps:[[2,'','FROM runs first. All four rows are candidates.',[['rows','SELECT name,status FROM leads']]],
      [3,'','WHERE checks each row and drops the one that is not NEW.',[['rows',"SELECT name,status FROM leads WHERE status='NEW'"]]],
      [4,'','ORDER BY sorts the rows that are left.',[['rows',"SELECT name,status FROM leads WHERE status='NEW' ORDER BY name"]]],
      [5,'','LIMIT keeps the first two. It runs last, after sorting.',[['rows',"SELECT name,status FROM leads WHERE status='NEW' ORDER BY name LIMIT 2"]]]],
    check:["SELECT group_concat(name,', ') FROM (SELECT name FROM leads WHERE status='NEW' ORDER BY name LIMIT 2)",'Dev, Meera']}
});
predictQuestion('databases','INSERT, UPDATE and DELETE',{
  code:`BEGIN;
UPDATE leads SET status = 'CALLED';
SELECT count(*) FROM leads WHERE status = 'CALLED';
ROLLBACK;`,
  ask:'leads has 3 rows and all are NEW. The learner meant to update only Asha. What does the count return?',
  answers:['1','3','0'],correct:1,
  why:['Nothing in the statement mentions Asha. The database cannot know which row was meant.',
    'An UPDATE without WHERE changes every row. Here ROLLBACK saves the data.',
    'Changes are visible inside the same transaction straight away, before any COMMIT.'],
  sql:{setup:"CREATE TABLE leads(id INTEGER PRIMARY KEY,name TEXT,status TEXT);INSERT INTO leads VALUES(1,'Asha','NEW'),(2,'Ravi','NEW'),(3,'Meera','NEW');",
    steps:[[1,'BEGIN','A transaction starts, so the changes can still be undone.',['leads']],
      [2,"UPDATE leads SET status='CALLED'",'There is no WHERE, so every row changes.',['leads']],
      [3,'','The count shows the mistake: 3 rows, not 1.',['leads',['count',"SELECT count(*) AS count FROM leads WHERE status='CALLED'"]]],
      [4,'ROLLBACK','ROLLBACK puts all three rows back. Add WHERE id = 1 and try again.',['leads']]],
    check:["SELECT count(*) FROM leads WHERE status='NEW'",'3']}
});
predictQuestion('databases','JOINs',{
  code:`SELECT courses.name, enrollments.learner
FROM courses
LEFT JOIN enrollments
  ON enrollments.course_id = courses.id;`,
  ask:'CSS has 2 learners, SQL has 1 and React has none. How many rows come back?',
  answers:['3 rows','4 rows','6 rows'],correct:1,
  why:['A plain JOIN returns 3. LEFT JOIN also keeps the course that matches nobody.',
    'Two CSS rows, one SQL row, and one React row whose learner is NULL.',
    'A join makes one row per match. It does not add up the rows of both tables.'],
  sql:{setup:CRM_COURSES+CRM_ENROLLMENTS,
    steps:[[2,'','Start with every course on the left.',['courses','enrollments']],
      [3,'','Rows with a matching course_id are joined. CSS matches twice, so it appears twice.',['courses',['result','SELECT courses.name,learner FROM courses JOIN enrollments ON course_id=courses.id ORDER BY courses.id']]],
      [4,'','React matched nothing. LEFT JOIN keeps it and fills the missing side with NULL.',['courses',['result','SELECT courses.name,learner FROM courses LEFT JOIN enrollments ON course_id=courses.id ORDER BY courses.id']]]],
    check:['SELECT count(*) FROM courses LEFT JOIN enrollments ON course_id=courses.id','4']}
});
predictQuestion('databases','GROUP BY and aggregates',{
  code:`SELECT source, COUNT(*) AS leads
FROM leads
WHERE status = 'NEW'
GROUP BY source
HAVING COUNT(*) > 1;`,
  ask:'Instagram has 3 leads, 2 of them NEW. Website has 2 leads, 1 of them NEW. What comes back?',
  answers:['instagram 3, website 2','instagram 2, website 1','instagram 2'],correct:2,
  why:['Those are the totals before WHERE removes the leads that are not NEW.',
    'These counts are right, but HAVING then drops the website group because 1 is not more than 1.',
    'WHERE filters rows first, GROUP BY counts what is left, and HAVING filters the groups.'],
  sql:{setup:"CREATE TABLE leads(name TEXT,source TEXT,status TEXT);INSERT INTO leads VALUES('Asha','instagram','NEW'),('Ravi','instagram','CALLED'),('Meera','website','NEW'),('Dev','instagram','NEW'),('Zoya','website','CALLED');",
    steps:[[2,'','All five leads.',[['rows','SELECT * FROM leads']]],
      [3,'','WHERE drops rows before anything is counted.',[['rows',"SELECT * FROM leads WHERE status='NEW'"]]],
      [4,'','GROUP BY makes one row per source and counts inside each group.',[['rows',"SELECT * FROM leads WHERE status='NEW'"],['groups',"SELECT source,count(*) AS leads FROM leads WHERE status='NEW' GROUP BY source"]]],
      [5,'','HAVING looks at the counts and drops the groups that are too small.',[['rows',"SELECT * FROM leads WHERE status='NEW'"],['groups',"SELECT source,count(*) AS leads FROM leads WHERE status='NEW' GROUP BY source HAVING count(*)>1"]]]],
    check:["SELECT group_concat(source||' '||n) FROM (SELECT source,count(*) n FROM leads WHERE status='NEW' GROUP BY source HAVING n>1)",'instagram 2']}
});
predictQuestion('databases','Indexes',{
  code:`CREATE INDEX idx_leads_status_created
  ON leads (status, created_at);

SELECT * FROM leads
WHERE created_at >= '2026-07-01';`,
  ask:'The index starts with status, but the query only filters on created_at. Can the index take you straight to the matching rows?',
  answers:['Yes, because created_at is in the index','Yes, but only if the table is small','No, because the index is sorted by status first'],correct:2,
  why:['It is in there, but matching dates are scattered across every status.',
    'Size does not change the sort order. On a small table the database would simply read every row.',
    'It is like looking up a first name in a phone book sorted by surname. The matching rows are not next to each other.']
});
predictQuestion('databases','Transactions and ACID',{
  code:`BEGIN;
INSERT INTO payments (customer, amount) VALUES ('Asha', 500);
UPDATE batches SET seats_left = seats_left - 1 WHERE id = 1;
-- the server loses power here
COMMIT;`,
  ask:'Power is lost before COMMIT. What is in the database after the restart?',
  answers:['The payment, but the seat is unchanged','The payment and one seat fewer','Neither change'],correct:2,
  why:['That half-finished state is exactly what a transaction prevents.',
    'Both were done inside the transaction, but COMMIT never ran, so neither counts.',
    'Until COMMIT the changes are provisional. On restart the database discards them together.']
});
predictQuestion('databases','Normalisation',{
  code:`UPDATE leads
SET mentor_phone = '555-0199'
WHERE name = 'Asha';`,
  ask:'Every lead row stores a copy of its mentor’s phone. Asha and Ravi share the mentor Noor. After this update, what do their rows say about Noor’s phone?',
  answers:['Both show the new number','Both show the old number','They show different numbers'],correct:2,
  why:['The update only touches rows where name is Asha. Ravi’s copy is a separate value.',
    'Asha’s row did change. The trouble is that it is the only one that did.',
    'Two copies, one update. Now the data disagrees with itself, and nothing says which copy is right.'],
  sql:{setup:"CREATE TABLE leads(name TEXT,mentor TEXT,mentor_phone TEXT);INSERT INTO leads VALUES('Asha','Noor','555-0100'),('Ravi','Noor','555-0100');CREATE TABLE mentors(id INTEGER,name TEXT,phone TEXT);INSERT INTO mentors VALUES(1,'Noor','555-0100');CREATE TABLE leads_2(name TEXT,mentor_id INTEGER);INSERT INTO leads_2 VALUES('Asha',1),('Ravi',1);",
    steps:[[1,'','Noor’s phone is copied into every lead.',['leads']],
      [2,"UPDATE leads SET mentor_phone='555-0199' WHERE name='Asha'",'Only Asha’s copy changes. Noor now has two phone numbers.',['leads']],
      [0,'','The fix: store Noor once and let each lead point at that row.',['mentors',['leads','SELECT * FROM leads_2']]],
      [0,"UPDATE mentors SET phone='555-0199' WHERE id=1",'One update, and every lead sees the new number.',['mentors',['leads','SELECT * FROM leads_2']]]],
    check:['SELECT count(DISTINCT mentor_phone) FROM leads','2']}
});
predictQuestion('databases','Migrations',{
  code:`ALTER TABLE leads
  RENAME COLUMN phone TO mobile;`,
  ask:'This runs while the old version of the app is still serving people. What happens?',
  answers:['The old app fails when it reads phone','Nothing until the new app is deployed','The database keeps both names for a while'],correct:0,
  why:['The old code still asks for phone, and that column is gone the moment the rename commits.',
    'The rename takes effect at once for everybody, including the version that is running now.',
    'No. A rename replaces the name. To keep both you add a new column and copy the data.'],
  scene:{title:'Change a column without breaking the app',code:'',nodes:['Old app','Database','New app'],frames:[
    {say:'The old app reads phone. This is the state before the change.',m:['Old app','Database','read phone'],v:{'Columns in leads':['phone']}},
    {say:'A direct rename would break this request. So first only add: the new column appears next to the old one.',m:['Database','Database','add mobile'],v:{'Columns in leads':['phone','mobile']}},
    {say:'Copy the existing numbers across, and write to both columns from now on.',m:['Database','Database','copy phone to mobile']},
    {say:'Deploy the new version. Both versions work at the same time.',m:['New app','Database','read mobile']},
    {say:'The old app can still run its query, so you can go back if something is wrong.',m:['Old app','Database','read phone']},
    {say:'Only when no old version is running do you remove phone.',m:['Database','Database','drop phone'],v:{'Columns in leads':['mobile']}}]}
});
predictQuestion('databases','ORMs and their trade-offs',{
  code:`const leads = await repo.find({ take: 50 });
for (const lead of leads) {
  const course = await lead.course;
  console.log(lead.name, course.name);
}`,
  ask:'lead.course is loaded when you first read it. How many queries does this send for 50 leads?',
  answers:['1','2','51'],correct:2,
  why:['One query would need a join. Nothing here tells the ORM to load courses with the leads.',
    'Two is what you get when the ORM loads all the courses together. Here each is loaded alone.',
    'One query for the list, then one more for each of the 50 leads. This is called the N+1 problem.'],
  scene:{title:'Count the queries',nodes:['Your code','Database'],frames:[
    {n:1,say:'The first query loads the list of leads.',m:['Your code','Database','SELECT … FROM leads LIMIT 50'],v:{Queries:1}},
    {n:3,say:'Reading lead.course sends another query for the first lead.',m:['Your code','Database','SELECT … FROM courses WHERE id = 3'],v:{Queries:2}},
    {n:3,say:'The second lead sends its own query as well.',m:['Your code','Database','SELECT … FROM courses WHERE id = 1'],v:{Queries:3}},
    {n:3,say:'This repeats for all 50. The code looks harmless, and only the SQL log shows it.',m:['Your code','Database','48 more queries','bad'],v:{Queries:51}},
    {n:1,say:'Asking for the courses up front turns it into one join.',m:['Your code','Database','SELECT … FROM leads JOIN courses …'],v:{Queries:1}}]}
});
predictQuestion('databases','Reading query plans with EXPLAIN',{
  code:`EXPLAIN ANALYZE
DELETE FROM leads WHERE status = 'SPAM';`,
  ask:'40 leads are marked SPAM. What does this do to them?',
  answers:['Shows a plan and leaves them alone','Fails, because EXPLAIN only accepts SELECT','Deletes them and reports the time taken'],correct:2,
  why:['Plain EXPLAIN does that. The word ANALYZE makes PostgreSQL really run the statement.',
    'EXPLAIN works on INSERT, UPDATE and DELETE too. That is what makes this one dangerous.',
    'ANALYZE measures real times by running the statement, so the rows are gone. Wrap it in BEGIN and ROLLBACK to be safe.']
});
predictQuestion('databases','Isolation levels and locking',{
  code:`-- both requests run this at the same time
SELECT seats_left FROM batches WHERE id = 1;
-- the app checks that seats_left is at least 1
UPDATE batches SET seats_left = seats_left - 1
WHERE id = 1;`,
  ask:'One seat is left and two requests run this together. What is the worst value seats_left can end with?',
  answers:['-1, because both can pass the check','0, because the second request sees no seats','1, because the two updates cancel out'],correct:0,
  why:['Both read 1 and both subtract. Put seats_left > 0 in the UPDATE, or lock the row with FOR UPDATE.',
    'Only if it reads after the first update. Both can read 1 before either one writes.',
    'The updates run one after the other and each subtracts 1. Neither undoes the other.']
});
predictQuestion('databases','CTEs and window functions',{
  code:`SELECT name, source,
  COUNT(*) OVER (PARTITION BY source) AS in_source
FROM leads;`,
  ask:'leads has 2 instagram rows and 1 website row. How many rows come back?',
  answers:['3','2','1'],correct:0,
  why:['A window function adds a column to every row. It does not merge rows.',
    'GROUP BY source would give 2, one per group. OVER keeps each row.',
    'COUNT(*) without OVER gives a single total. OVER changes that.'],
  sql:{setup:"CREATE TABLE leads(name TEXT,source TEXT);INSERT INTO leads VALUES('Asha','instagram'),('Ravi','website'),('Meera','instagram');",
    steps:[[3,'','Three leads.',[['rows','SELECT * FROM leads']]],
      [2,'','PARTITION BY source places rows with the same source together for counting.',[['rows','SELECT * FROM leads ORDER BY source']]],
      [2,'','Each row gets the count of its own group. All three rows are still there.',[['result','SELECT name,source,count(*) OVER (PARTITION BY source) AS in_source FROM leads ORDER BY source']]],
      [2,'','Compare GROUP BY: one row per group, and the names are gone.',[['result','SELECT name,source,count(*) OVER (PARTITION BY source) AS in_source FROM leads ORDER BY source'],['with GROUP BY source','SELECT source,count(*) AS in_source FROM leads GROUP BY source']]]],
    check:['SELECT count(*) FROM (SELECT count(*) OVER (PARTITION BY source) FROM leads)','3']}
});
predictQuestion('databases','JSONB in PostgreSQL',{
  code:`-- meta is {"utm": "instagram", "visits": 3}
UPDATE leads
SET meta = meta || '{"visits": 4}'
WHERE id = 812;`,
  ask:'What is meta after the update?',
  answers:['{"utm": "instagram", "visits": 4}','{"visits": 4}','{"utm": "instagram", "visits": 3}'],correct:0,
  why:['|| keeps the existing keys and lets the right side win where both have the same key.',
    'That is what meta = \'{"visits": 4}\' would do. The || operator merges instead.',
    'When both sides have a key, the value on the right replaces the one on the left.']
});
predictQuestion('databases','Redis',{
  code:`SET lead:812 "Asha" EX 300
SET lead:812 "Asha K"
TTL lead:812`,
  ask:'The first SET expires after 300 seconds. TTL returns the seconds left, or -1 for a key that never expires. What does it return?',
  answers:['About 300','0','-1'],correct:2,
  why:['The second SET wrote a new value without EX, and that removed the old expiry.',
    'TTL does not use 0 for a key that will stay. -1 is the sign for no expiry.',
    'A plain SET clears the expiry. The key now stays until someone deletes it. Use KEEPTTL or set EX again.']
});
predictQuestion('databases','NoSQL and MongoDB',{
  code:`db.leads.updateOne(
  { phone: "555-0100" },
  { status: "CALLED" }
);`,
  ask:'The second argument has no $set. What happens?',
  answers:['Only status changes','The whole document becomes { status: "CALLED" }','MongoDB rejects the call'],correct:2,
  why:['You need { $set: { status: "CALLED" } } for that.',
    'The old update() call did this, which lost data. updateOne protects you from it.',
    'updateOne only accepts update operators such as $set and $push. A plain object is an error.'],
  scene:{title:'What $set changes',code:'',frames:[
    {say:'The document has calls stored inside it, so one read gets everything.',v:{phone:'555-0100',status:'NEW',calls:['busy']}},
    {say:'updateOne without an operator is refused. The document stays as it was.',v:{Reply:'error: update needs an operator such as $set'}},
    {say:'With $set only the named field changes.',v:{Reply:'1 document changed',status:'CALLED'}},
    {say:'$push adds to the list inside the same document.',v:{calls:['busy','answered']}}]}
});
predictQuestion('databases','Backups, replication and recovery',{
  file:'what happened',
  code:`14:00  backup finishes
14:20  Asha pays
14:30  someone runs DELETE FROM payments;
14:31  the replica copies that change`,
  ask:'You have the 14:00 backup and an up-to-date replica. Where is Asha’s payment at 14:35?',
  answers:['On the replica','In the backup','In neither of them'],correct:2,
  why:['A replica copies every change, including the delete. It protects against a broken server, not a mistake.',
    'The backup was finished 20 minutes before she paid.',
    'You also need the log of changes since 14:00, replayed up to 14:29. This is called point-in-time recovery.'],
  scene:{title:'Follow one payment',frames:[
    {n:1,say:'The backup is a copy of the data at 14:00.',v:{Server:['Ravi'],Replica:['Ravi'],'14:00 backup':['Ravi']}},
    {n:2,say:'Asha pays. The replica gets the change at once, the backup does not.',v:{Server:['Ravi','Asha'],Replica:['Ravi','Asha'],'Change log':['Asha pays']}},
    {n:3,say:'A DELETE without WHERE empties the table.',v:{Server:[],'Change log':['Asha pays','delete all']}},
    {n:4,say:'The replica does its job and copies the mistake.',v:{Replica:[]}},
    {n:1,say:'Recovery starts from the 14:00 backup.',v:{Server:['Ravi']}},
    {n:2,say:'Then replay the log and stop just before the delete. Both payments are back.',v:{Server:['Ravi','Asha']}}]}
});

predictQuestion('course-postgresql-for-developers','Prevent duplicate enrollments',{
  code:`CREATE TABLE booking (
  learner_id INTEGER,
  course_id  INTEGER,
  PRIMARY KEY (learner_id, course_id)
);
INSERT INTO booking VALUES (7, 3);
INSERT INTO booking VALUES (7, 4);
INSERT INTO booking VALUES (7, 3);`,
  ask:'The key covers both columns. Which insert fails?',
  answers:['The third, because the pair (7, 3) is there already','The second, because learner 7 is there already','None of them'],correct:0,
  why:['A composite key makes the combination unique. (7, 3) exists, so the database refuses a second one.',
    'Neither column has to be unique alone. The same learner can take several courses.',
    'Without the key all three would be saved, and the learner would be enrolled twice.'],
  sql:{setup:'CREATE TABLE booking(learner_id INTEGER,course_id INTEGER,PRIMARY KEY(learner_id,course_id));',
    steps:[[4,'','The key is the pair of columns, not one of them.',['booking']],
      [6,'INSERT INTO booking VALUES(7,3)','(7, 3) is new, so it is saved.',['booking']],
      [7,'INSERT INTO booking VALUES(7,4)','Learner 7 again, but a different course. (7, 4) is a new pair.',['booking']],
      [8,'!INSERT INTO booking VALUES(7,3)','(7, 3) is already there. The insert fails and no row is added.',['booking']]],
    check:['SELECT count(*) FROM booking','2']}
});
predictQuestion('course-postgresql-for-developers','Roll back a seat transfer',{
  code:`-- seats must be 0 or more
BEGIN;
UPDATE seats SET available = available + 2 WHERE course = 'SQL';
UPDATE seats SET available = available - 2 WHERE course = 'CSS';
ROLLBACK;`,
  ask:'CSS has 1 seat and SQL has 1. Moving 2 seats fails on the CSS line, then ROLLBACK runs. How many seats does SQL have?',
  answers:['3','1','2'],correct:1,
  why:['The first update did give SQL 3 seats, but only inside the transaction.',
    'ROLLBACK undoes everything since BEGIN, including the update that worked.',
    'A transaction never keeps part of a change. It is all or nothing.'],
  sql:{setup:"CREATE TABLE seats(course TEXT PRIMARY KEY,available INTEGER CHECK(available>=0));INSERT INTO seats VALUES('CSS',1),('SQL',1);",
    steps:[[2,'BEGIN','The transaction starts. Nothing is final until COMMIT.',['seats']],
      [3,"UPDATE seats SET available=available+2 WHERE course='SQL'",'SQL goes up to 3, but only inside this transaction.',['seats']],
      [4,"!UPDATE seats SET available=available-2 WHERE course='CSS'",'CSS would become -1, which the rule forbids. This update fails.',['seats']],
      [5,'ROLLBACK','ROLLBACK also undoes the update that worked. Both courses are back to 1.',['seats']]],
    check:["SELECT available FROM seats WHERE course='SQL'",'1']}
});

// Lessons that already had a marked question get a scene of the same query.
predictQuestion('course-postgresql-for-developers','Keep empty groups in a report',{
  code:`SELECT c.name, COUNT(e.id) AS learners
FROM courses AS c
LEFT JOIN enrollments AS e ON e.course_id = c.id
GROUP BY c.id, c.name;`,
  sql:{setup:CRM_COURSES+CRM_ENROLLMENTS,
    steps:[[2,'','Three courses. Nobody has joined React.',[['courses','SELECT name FROM courses']]],
      [3,'','LEFT JOIN keeps React and puts NULL where the enrollment would be.',[['joined','SELECT c.name,e.id AS enrollment FROM courses c LEFT JOIN enrollments e ON e.course_id=c.id ORDER BY c.id']]],
      [1,'','COUNT(e.id) skips NULL, so React counts 0.',[['joined','SELECT c.name,e.id AS enrollment FROM courses c LEFT JOIN enrollments e ON e.course_id=c.id ORDER BY c.id'],['COUNT(e.id)','SELECT c.name,count(e.id) AS learners FROM courses c LEFT JOIN enrollments e ON e.course_id=c.id GROUP BY c.id']]],
      [1,'','COUNT(*) would count the row itself and report one learner for React.',[['COUNT(e.id)','SELECT c.name,count(e.id) AS learners FROM courses c LEFT JOIN enrollments e ON e.course_id=c.id GROUP BY c.id'],['COUNT(*)','SELECT c.name,count(*) AS learners FROM courses c LEFT JOIN enrollments e ON e.course_id=c.id GROUP BY c.id']]]],
    check:["SELECT count(e.id) FROM courses c LEFT JOIN enrollments e ON e.course_id=c.id WHERE c.name='React'",'0']}
});
predictQuestion('course-online-postgresql','Filter rows with WHERE',{
  code:`SELECT id, name
FROM courses
WHERE name LIKE '%S%'
ORDER BY id;`,
  sql:{setup:CRM_COURSES,
    steps:[[2,'','FROM reads every course.',[['rows','SELECT * FROM courses']]],
      [3,'','WHERE keeps names that contain a capital S. React has none.',[['rows',"SELECT * FROM courses WHERE name GLOB '*S*'"]]],
      [4,'','ORDER BY sorts what is left by id.',[['rows',"SELECT * FROM courses WHERE name GLOB '*S*' ORDER BY id"]]]],
    check:["SELECT count(*) FROM courses WHERE name GLOB '*S*'",'2']}
});
predictQuestion('course-online-postgresql','Combine tables with a JOIN',{
  code:`SELECT courses.name, enrollments.id AS enrollment
FROM courses
JOIN enrollments ON enrollments.course_id = courses.id
ORDER BY enrollments.id;`,
  sql:{setup:CRM_COURSES+CRM_ENROLLMENTS,
    steps:[[2,'','Two tables. course_id says which course each enrollment belongs to.',['courses','enrollments']],
      [3,'','Enrollment 1 has course_id 1, so it is joined to CSS.',['enrollments',['result','SELECT courses.name,enrollments.id AS enrollment FROM courses JOIN enrollments ON course_id=courses.id WHERE enrollments.id<2']]],
      [3,'','The other two find their courses in the same way.',['enrollments',['result','SELECT courses.name,enrollments.id AS enrollment FROM courses JOIN enrollments ON course_id=courses.id ORDER BY enrollments.id']]],
      [4,'','React has no enrollments, so a plain JOIN leaves it out.',['courses',['result','SELECT courses.name,enrollments.id AS enrollment FROM courses JOIN enrollments ON course_id=courses.id ORDER BY enrollments.id']]]],
    check:['SELECT count(*) FROM courses JOIN enrollments ON course_id=courses.id','3']}
});
predictQuestion('course-online-postgresql','Summarise rows with GROUP BY',{
  code:`SELECT courses.name, COUNT(enrollments.id) AS students
FROM courses
LEFT JOIN enrollments ON enrollments.course_id = courses.id
GROUP BY courses.id
ORDER BY students DESC, courses.name;`,
  sql:{setup:CRM_COURSES+CRM_ENROLLMENTS,
    steps:[[3,'','LEFT JOIN makes one row per match and keeps React without one.',[['joined','SELECT courses.name,enrollments.id AS enrollment FROM courses LEFT JOIN enrollments ON course_id=courses.id ORDER BY courses.id']]],
      [4,'','GROUP BY folds the rows of each course into one and counts them.',[['joined','SELECT courses.name,enrollments.id AS enrollment FROM courses LEFT JOIN enrollments ON course_id=courses.id ORDER BY courses.id'],['groups','SELECT courses.name,count(enrollments.id) AS students FROM courses LEFT JOIN enrollments ON course_id=courses.id GROUP BY courses.id']]],
      [5,'','ORDER BY puts the biggest group first.',[['groups','SELECT courses.name,count(enrollments.id) AS students FROM courses LEFT JOIN enrollments ON course_id=courses.id GROUP BY courses.id ORDER BY students DESC,courses.name']]]],
    check:["SELECT count(enrollments.id) FROM courses LEFT JOIN enrollments ON course_id=courses.id WHERE name='CSS'",'2']}
});
