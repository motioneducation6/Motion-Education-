// Calendar and data functions are shared by the offline app and its Node tests.
(function (root) {
  'use strict';

  const formats = {
    Instagram: ['Reel', 'Carousel', 'Story', 'Post', 'Live'],
    YouTube: ['Short', 'Video', 'Live', 'Community'],
    LinkedIn: ['Post', 'Carousel', 'Article', 'Video', 'Poll'],
    Facebook: ['Post', 'Reel', 'Story', 'Video', 'Live'],
    X: ['Post', 'Thread', 'Poll', 'Video']
  };
  const stages = ['Draft', 'In review', 'Ready', 'Posted'];
  const covers = ['None', 'Track', 'Layers', 'Lens', 'Court', 'Signal', 'Summit', 'Bloom'];
  const kinds = ['posts', 'ideas', 'sets'];
  const pad = n => String(n).padStart(2, '0');
  const dateKey = d => [String(d.getFullYear()).padStart(4, '0'), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
  const localDate = day => new Date(day + 'T12:00:00');
  const validDay = day => typeof day === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(day)
    && dateKey(localDate(day)) === day;
  // Keep local calendar dates stable when UTC offsets or daylight saving change.
  function shift(day, amount) {
    const d = localDate(day);
    d.setDate(d.getDate() + amount);
    return dateKey(d);
  }

  function monday(day) {
    return shift(day, -((localDate(day).getDay() + 6) % 7));
  }

  function byTime(a, b) {
    return (a.day + a.time).localeCompare(b.day + b.time);
  }

  function matches(item, search) {
    const fields = [item.title, item.body, item.platform, item.format, item.stage, item.day];
    return fields.join(' ').toLowerCase().includes(search.trim().toLowerCase());
  }

  function hashtags(text) {
    const seen = new Set();
    const result = [];
    for (const word of text.normalize('NFC').split(/[\s,#，]+/u)) {
      const tag = word.replace(/[^\p{L}\p{M}\p{N}_]/gu, '');
      if (!tag || seen.has(tag.toLowerCase())) continue;
      seen.add(tag.toLowerCase());
      result.push('#' + tag);
    }
    return result.join(' ');
  }

  function csvCell(value) {
    let field = String(value);
    // Keep common spreadsheet formula prefixes as text.
    if (/^\s*[=+@\-＝＋＠－]|^[\r\n\t]/u.test(field)) field = "'" + field;
    return '"' + field.replaceAll('"', '""') + '"';
  }

  function csv(posts) {
    const rows = [['Date', 'Time', 'Platform', 'Format', 'Title', 'Caption', 'Status']];
    for (const p of [...posts].sort(byTime)) {
      rows.push([p.day, p.time, p.platform, p.format, p.title, p.body, p.stage]);
    }
    return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
  }

  // Only accept known fields, formats and IDs. Imported values remain plain text.
  function validate(data) {
    const output = {version: 1};
    const ids = new Set();
    function check(condition) {
      if (!condition) throw new Error('Invalid Postlane backup. Check the file and try again.');
    }
    check(data && data.version === 1);
    for (const kind of kinds) {
      check(Array.isArray(data[kind]));
      output[kind] = data[kind].map(item => {
        check(item && typeof item.id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(item.id));
        check(!ids.has(item.id));
        ids.add(item.id);
        check(typeof item.title === 'string' && item.title.trim() && item.title.length <= 140);
        check(typeof item.body === 'string' && item.body.length <= 10000);
        const clean = {id: item.id, title: item.title, body: item.body};
        if (item.sample === true) clean.sample = true;
        if (kind === 'sets') check(hashtags(item.body) && hashtags(item.body) === item.body);
        if (kind === 'posts') {
          check(validDay(item.day) && typeof item.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time));
          check(typeof item.platform === 'string' && Object.hasOwn(formats, item.platform)
            && formats[item.platform].includes(item.format));
          check(stages.includes(item.stage) && covers.includes(item.cover));
          for (const key of ['day', 'time', 'platform', 'format', 'stage', 'cover']) clean[key] = item[key];
        }
        return clean;
      });
    }
    return output;
  }

  function withoutSamples(data) {
    const result = {version: 1};
    for (const kind of kinds) result[kind] = data[kind].filter(item => !item.sample);
    return result;
  }

  function examples(start) {
    const posts = [
      [0,'09:30','Instagram','Reel',2,'Track','The 30-second sprint challenge','One lap, one stopwatch, and a friend to beat. Who would you race? 🏃\n\n#sportsday #trackandfield'],
      [0,'17:00','LinkedIn','Post',0,'None','What students taught me','I asked a student how long the model took to build. She asked if I meant the five versions that failed or the one on the table.'],
      [1,'11:00','LinkedIn','Carousel',1,'Layers','One idea, five posts','Take one good question from your audience. Turn it into a poll, a short demo, a checklist, a story and a follow-up post.'],
      [2,'10:00','YouTube','Short',2,'Lens','Behind the scenes on shoot day','A tiny microphone, a noisy hall, and one student who nailed the first take. Come behind the camera with us.'],
      [2,'18:30','Instagram','Story',0,'None','Ask us anything','What do you want to see in the next video? Drop a question below.'],
      [3,'12:30','Instagram','Carousel',1,'Court','Sports day essentials','Water bottle? Check. Team colours? Check. Swipe for the rest of your match-day checklist.'],
      [4,'09:00','LinkedIn','Post',0,'None','A note to first-time creators','Your first cut can be rough. Share it with one person and ask where their attention wandered.'],
      [4,'16:00','YouTube','Video',2,'Signal','Meet the young inventors','Three students. Three problems they noticed on the way to school. Here is what they built to solve them.'],
      [5,'11:30','Instagram','Reel',0,'Summit','Weekend photo walk','Pick one colour and go for a walk. Show us the first five places you spot it.\n\n#photowalk #weekend']
    ].map(([n,time,platform,format,status,cover,title,body],i) => ({
      id:'sample-p'+i, sample:true, day:shift(start,n), time, platform, format, stage: stages[status], cover, title, body
    }));
    function notes(prefix, pairs) {
      return pairs.map(([title,body],i) => ({id:prefix+i, title, body, sample:true}));
    }
    return {version:1, posts, ideas:notes('sample-i',[
      ['The first attempt','Ask a student to bring the first sketch of their invention. Film the sketch and the finished model in the same frame.'],
      ['One tip in ten seconds','Invite three coaches to share the one warm-up drill they always use. Give each coach ten seconds.'],
      ['A day in the edit room','Show the raw footage beside the final reel. Explain which two seconds took the longest to edit.']
    ]), sets:notes('sample-s',[
      ['Student projects','#studentinnovation #sciencefair #younginventors #stem #learningbydoing'],
      ['Sports day','#sportsday #schoolsports #trackandfield #teamspirit #gameday'],
      ['Creator notes','#contentcreation #socialmedia #behindthescenes #creativemarketing']
    ])};
  }

  const api = {formats, stages, covers, kinds, dateKey, localDate, validDay, shift, monday, byTime,
    matches, hashtags, csv, validate, withoutSamples, examples};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Planner = api;
})(globalThis);
