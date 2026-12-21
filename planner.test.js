// Run with node --test planner.test.js (Node.js 20+). No package install needed.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./planner.js');
const sample = () => P.examples('2026-12-28');

test('Sunday is the last day of the same Monday-based week', () => {
  assert.equal(P.monday('2027-01-03'), '2026-12-28');
  assert.equal(P.monday('2027-01-04'), '2027-01-04');
});

test('local date arithmetic handles leap days, DST and midnight', () => {
  assert.equal(P.shift('2024-02-28',1), '2024-02-29');
  assert.equal(P.shift('2026-03-07',2), '2026-03-09');
  assert.equal(P.shift('2026-11-02',-2), '2026-10-31');
  assert.equal(P.dateKey(new Date(2026,11,21,0,1)), '2026-12-21');
  assert.equal(P.validDay('2026-02-29'), false);
  assert.equal(P.validDay('2026-00-10'), false);
});

test('hashtag sets preserve first spelling and Hindi vowel signs', () => {
  assert.equal(P.hashtags(' खेल, #SPORTS #sports #खेल, #टेक्नोलॉजी 🎓 '), '#खेल #SPORTS #टेक्नोलॉजी');
  assert.equal(P.hashtags(',,# #  '), '');
  assert.equal(P.hashtags('#one#two #Three_3'), '#one #two #Three_3');
});

test('CSV escapes punctuation, newlines and formula-like fields without changing the draft', () => {
  const post = {...sample().posts[0],title:' =2+2',body:'Hello, "दोस्त"\n🏅'};
  const csv = P.csv([post]);
  assert.ok(csv.startsWith('\uFEFF"Date","Time"'));
  assert.ok(csv.includes('"\' =2+2"'));
  assert.ok(csv.includes('"Hello, ""दोस्त""\n🏅"'));
  assert.equal(post.title, ' =2+2');
});

test('CSV orders all posts by date and local time, including across New Year', () => {
  const rows = sample().posts.reverse();
  const out = P.csv(rows);
  assert.ok(out.indexOf('The 30-second sprint challenge') < out.indexOf('What students taught me'));
  assert.ok(out.indexOf('What students taught me') < out.indexOf('Weekend photo walk'));
  assert.equal(rows[0].title,'Weekend photo walk');
});

test('search looks inside captions, titles and platform names', () => {
  const item = sample().posts[0];
  assert.ok(P.matches(item, '  InStAGRAM '));
  assert.ok(P.matches(item,'#SPORTSDAY'));
  assert.ok(P.matches(item,'sprint'));
  assert.ok(!P.matches(item,'Facebook'));
});

test('backup round trip preserves content and removes unknown properties', () => {
  const data = sample();
  const parsed = JSON.parse(JSON.stringify(data));
  parsed.posts[0].unneeded = true;
  assert.deepEqual(P.validate(parsed),data);
});

test('malformed or duplicated entries are rejected before a restore', () => {
  for (const change of [
    {day:'2026-11-31'}, {time:'24:00'}, {time:'10:9'}, {platform:'constructor'},
    {format:'Short'}, {stage:'Missing'}, {cover:'Unknown'}, {title:'  '},
    {body:'x'.repeat(10001)}, {id:'invalid" id'}, {id:'sample-i0'}
  ]) {
    const next=sample();
    Object.assign(next.posts[0],change);
    assert.throws(()=>P.validate(next),/Invalid Postlane/);
  }
  assert.throws(()=>P.validate({version:2}));
  assert.throws(()=>P.validate(null));
  assert.throws(()=>P.validate({...sample(),ideas:[null]}));
});

test('removing examples keeps user content and edited examples', () => {
  const data=sample();
  delete data.posts[0].sample;
  data.ideas.push({id:'mine', title:'My idea', body:'My original note'});
  const clean=P.withoutSamples(data);
  assert.equal(clean.posts.length,1);
  assert.equal(clean.ideas[0].title,'My idea');
  assert.equal(clean.sets.length,0);
  assert.ok(data.posts.length>1);
  assert.deepEqual(P.validate(clean),clean);
});
