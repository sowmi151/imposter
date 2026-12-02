const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const srv = http.createServer(app);
const io = new Server(srv);
app.use(express.static('public'));

const W = {
  Animals: 'dog cat elephant penguin giraffe dolphin'.split(' '),
  Food: 'pizza burger sushi pasta tacos ramen'.split(' '),
  Movies: 'titanic frozen avatar inception shrek jaws'.split(' '),
  Sports: 'soccer tennis golf boxing surfing curling'.split(' '),
  Places: 'beach airport library museum desert volcano'.split(' '),
  Technology: 'laptop robot drone router blockchain satellite'.split(' '),
  Celebrities: 'beyonce messi shakira rihanna ronaldo adele'.split(' '),
  'Everyday Objects': 'spoon umbrella pillow toothbrush scissors kettle'.split(' ')
};

const rooms = {};
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const AVS = ['detective', 'astronaut', 'fox', 'panda', 'frog', 'cat', 'mystery'];
const rnd = a => a[Math.floor(Math.random() * a.length)];
const clean = s => String(s || '').replace(/[<>]/g, '').trim().slice(0, 200);

function pickWord(s) {
  let c = s.cat === 'Random' || !W[s.cat] ? rnd(Object.keys(W)) : s.cat;
  let l = W[c];
  const o = { Easy: 0, Medium: 2, Hard: 3 }[s.diff] || 0;
  l = l.slice(o, o + 3);
  const cu = (s.custom || '').split(',').map(x => x.trim()).filter(Boolean);
  return cu.length ? rnd(cu) : rnd(l);
}

function getOrderedPlayers(r) {
  return r.order
    .map((id, idx) => {
      const pl = r.players.get(id);
      if (!pl) return null;
      return {
        position: idx + 1,
        id: pl.id,
        name: pl.name,
        avatar: pl.avatar,
        online: pl.online,
        isCurrent: idx === r.turn
      };
    })
    .filter(Boolean);
}

function view(r, p) {
  const imp = r.imps.includes(p.id);
  const g = r.phase !== 'lobby';
  const rv = ['guess', 'results'].includes(r.phase);
  const orderedPlayers = getOrderedPlayers(r);
  const currentTurnId = r.order[r.turn] || null;
  const currentTurnPlayer = currentTurnId ? r.players.get(currentTurnId) : null;
  const cluesPerPlayer = (r.s && r.s.cluesPerPlayer) || 1;

  return {
    code: r.code,
    me: p.id,
    host: r.host,
    phase: r.phase,
    settings: r.s,
    cluesPerPlayer,
    clueRound: r.clueRound || 1,
    players: [...r.players.values()].map(q => ({
      id: q.id,
      name: q.name,
      avatar: q.avatar,
      ready: q.ready,
      online: q.online,
      score: q.score
    })),
    role: g ? (imp ? 'imposter' : 'normal') : null,
    word: g && !imp ? r.word : null,
    turn: currentTurnId,
    turnName: currentTurnPlayer ? currentTurnPlayer.name : null,
    turnIndex: r.turn,
    order: r.order,
    clueOrder: orderedPlayers,
    clues: r.clues,
    deadline: r.deadline,
    commonChatDurationMs: (r.s.discSec || 60) * 1000,
    voted: Object.keys(r.votes),
    myVote: r.votes[p.id] || null,
    cands: r.cands,
    tally: rv ? r.tally : null,
    out: rv ? r.out : null,
    guessing: r.phase === 'guess' && imp && r.out === p.id,
    result: r.phase === 'results' ? r.result : null,
    chat: r.chat.slice(-100)
  };
}

const push = r => r.players.forEach(p => p.sid && io.to(p.sid).emit('room_updated', view(r, p)));
const timer = (r, ms, f) => {
  clearTimeout(r.t);
  r.deadline = Date.now() + ms;
  r.t = setTimeout(f, ms);
};

function advanceToNextOnlineTurn(r) {
  r.turn++;
  while (r.turn < r.order.length) {
    const nextId = r.order[r.turn];
    const nextPlayer = r.players.get(nextId);
    if (nextPlayer && nextPlayer.online) break;
    r.turn++;
  }
}

function startGame(r) {
  const ids = [...r.players.keys()];
  r.word = pickWord(r.s);
  const n = Math.max(1, Math.min(r.s.imps, Math.floor((ids.length - 1) / 2)));
  r.imps = ids.sort(() => Math.random() - 0.5).slice(0, n);
  r.order = [...ids].sort(() => Math.random() - 0.5);
  r.clueRound = 1;
  r.turn = -1;
  advanceToNextOnlineTurn(r);
  r.clues = [];
  r.votes = {};
  r.tally = null;
  r.out = null;
  r.result = null;
  r.revoted = false;
  r.phase = 'clues';

  const firstMs = r.turn === 0 ? 45000 : 30000;
  timer(r, firstMs, () => next(r));
  push(r);
}

function next(r) {
  advanceToNextOnlineTurn(r);
  if (r.turn >= r.order.length) {
    const targetRounds = (r.s && r.s.cluesPerPlayer) || 1;
    const currentRound = r.clueRound || 1;
    if (currentRound < targetRounds) {
      r.clueRound = currentRound + 1;
      r.turn = -1;
      advanceToNextOnlineTurn(r);
      if (r.turn < r.order.length) {
        timer(r, 30000, () => next(r));
        push(r);
        return;
      }
    }
    r.phase = 'discussion';
    const commonChatMs = (r.s.discSec || 60) * 1000;
    timer(r, commonChatMs, () => vote(r));
  } else {
    timer(r, 30000, () => next(r));
  }
  push(r);
}

function vote(r, c) {
  r.phase = 'voting';
  r.votes = {};
  r.cands = c || [...r.players.keys()];
  timer(r, 45000, () => tally(r));
  push(r);
}

function tally(r) {
  clearTimeout(r.t);
  const t = {};
  Object.values(r.votes).forEach(v => (t[v] = (t[v] || 0) + 1));
  const m = Math.max(0, ...Object.values(t));
  const top = Object.keys(t).filter(k => t[k] === m);
  if (top.length > 1 && !r.revoted && m > 0) {
    r.revoted = true;
    return vote(r, top);
  }
  r.tally = t;
  r.out = top.length ? rnd(top) : rnd(r.cands);
  if (r.imps.includes(r.out)) {
    r.phase = 'guess';
    timer(r, 30000, () => finish(r, false));
  } else {
    finish(r, true);
  }
  push(r);
}

function finish(r, impWin, guess) {
  clearTimeout(r.t);
  r.phase = 'results';
  r.result = { word: r.word, imps: r.imps, impWin, guess: guess || null };
  r.players.forEach((p, id) => {
    if (r.imps.includes(id) === impWin) p.score++;
  });
  push(r);
}

const ctx = s => {
  const { code, id } = s.data || {};
  const r = rooms[code];
  return r && r.players.has(id) ? [r, r.players.get(id)] : [];
};

io.on('connection', s => {
  let last = [];
  const ok = f => (d, a) => {
    try {
      f(d || {}, typeof a === 'function' ? a : () => {});
    } catch (e) {
      console.error(e);
    }
  };
  const bind = (r, p) => {
    p.sid = s.id;
    p.online = true;
    s.data = { code: r.code, id: p.id };
    s.join(r.code);
    r.seen = Date.now();
  };

  s.on('create_room', ok((d, a) => {
    let c;
    do {
      c = Array.from({ length: 6 }, () => rnd(CH)).join('');
    } while (rooms[c]);
    const name = clean(d.name).slice(0, 16);
    if (!name) return a({ err: 'Enter a username' });
    const id = crypto.randomUUID();
    const discSec = Math.min(300, Math.max(15, Number(d.discSec) || 60));
    const cluesPerPlayer = Math.min(5, Math.max(1, Number(d.cluesPerPlayer) || 3));
    const r = (rooms[c] = {
      code: c,
      host: id,
      s: {
        max: Math.min(12, Math.max(3, +d.max || 8)),
        imps: Math.max(1, +d.imps || 1),
        cat: d.cat,
        diff: d.diff,
        custom: clean(d.custom),
        discSec,
        cluesPerPlayer
      },
      players: new Map(),
      phase: 'lobby',
      order: [],
      imps: [],
      clues: [],
      clueRound: 1,
      votes: {},
      chat: [],
      turn: 0
    });
    const p = { id, name, avatar: AVS.includes(d.avatar) ? d.avatar : 'mystery', ready: true, online: true, score: 0 };
    r.players.set(id, p);
    bind(r, p);
    a({ code: c, token: id });
    push(r);
  }));

  s.on('join_room', ok((d, a) => {
    const r = rooms[String(d.code || '').toUpperCase()];
    if (!r) return a({ err: 'Room not found. Check the code or link.' });
    const ex = d.token && r.players.get(d.token);
    if (ex) {
      bind(r, ex);
      io.to(r.code).emit('player_reconnected', ex.name);
      push(r);
      return a({ code: r.code, token: ex.id });
    }
    if (d.token) return a({ err: 'Session expired', stale: 1 });
    const name = clean(d.name).slice(0, 16);
    if (!name) return a({ err: 'Enter a username' });
    if (r.phase !== 'lobby') return a({ err: 'Game already started' });
    if (r.players.size >= r.s.max) return a({ err: 'Room is full' });
    if ([...r.players.values()].some(p => p.name.toLowerCase() === name.toLowerCase())) {
      return a({ err: 'Username already taken' });
    }
    const p = { id: crypto.randomUUID(), name, avatar: AVS.includes(d.avatar) ? d.avatar : 'cat', ready: false, online: true, score: 0 };
    r.players.set(p.id, p);
    bind(r, p);
    a({ code: r.code, token: p.id });
    push(r);
  }));

  s.on('player_ready', ok(() => {
    const [r, p] = ctx(s);
    if (r && r.phase === 'lobby') {
      p.ready = !p.ready;
      push(r);
    }
  }));

  s.on('kick_player', ok(d => {
    const [r, p] = ctx(s);
    if (!r || r.host !== p.id || r.phase !== 'lobby' || d.id === p.id) return;
    const k = r.players.get(d.id);
    if (k) {
      io.to(k.sid).emit('kicked');
      r.players.delete(d.id);
      push(r);
    }
  }));

  s.on('leave_room', ok(() => {
    const [r, p] = ctx(s);
    if (!r) return;
    s.leave(r.code);
    r.players.delete(p.id);
    if (r.host === p.id) r.host = [...r.players.keys()][0];
    if (!r.players.size) delete rooms[r.code];
    else push(r);
    s.data = {};
  }));

  s.on('start_game', ok((d, a) => {
    const [r, p] = ctx(s);
    if (!r || r.host !== p.id || r.phase !== 'lobby') return;
    const ps = [...r.players.values()];
    if (ps.length < 3) return a({ err: 'Need at least 3 players' });
    if (ps.some(q => !q.ready)) return a({ err: 'Everyone must be ready' });
    startGame(r);
  }));

  s.on('send_chat_message', ok((d, a) => {
    const [r, p] = ctx(s);
    const t = clean(d.text);
    const n = Date.now();
    last = last.filter(x => n - x < 5000);
    if (!r || !t) return a({ err: 'Message cannot be empty' });
    if (last.length >= 6) return a({ err: 'Slow down—too many messages' });
    const allowedPhases = ['lobby', 'clues', 'discussion', 'voting', 'results'];
    if (!allowedPhases.includes(r.phase)) return a({ err: 'Chat unavailable right now' });
    last.push(n);
    r.chat.push({
      ch: r.phase === 'lobby' ? 'lobby' : 'game',
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      phase: r.phase,
      t: n,
      text: t
    });
    push(r);
    a({ ok: true });
  }));

  s.on('typing', ok(() => {
    const [r, p] = ctx(s);
    if (r) s.to(r.code).emit('typing', p.name);
  }));

  s.on('submit_clue', ok((d, a) => {
    const [r, p] = ctx(s);
    if (!r || r.phase !== 'clues' || r.order[r.turn] !== p.id) return a({ err: 'Not your clue turn' });
    const t = clean(d.text).slice(0, 60);
    if (!t) return a({ err: 'Enter a clue' });
    if (!r.imps.includes(p.id) && r.word && t.toLowerCase().includes(r.word.toLowerCase())) {
      return a({ err: "Don't reveal the secret word!" });
    }
    r.clues.push({ id: p.id, name: p.name, avatar: p.avatar, text: t, round: r.clueRound || 1 });
    clearTimeout(r.t);
    next(r);
    a({ ok: true });
  }));

  s.on('submit_vote', ok((d, a) => {
    const [r, p] = ctx(s);
    if (!r || r.phase !== 'voting' || r.votes[p.id] || d.id === p.id || !r.cands.includes(d.id) || !r.players.has(d.id)) {
      return a({ err: 'Invalid vote' });
    }
    r.votes[p.id] = d.id;
    if ([...r.players.values()].filter(q => q.online).every(q => r.votes[q.id])) tally(r);
    else push(r);
    a({ ok: true });
  }));

  s.on('guess_word', ok(d => {
    const [r, p] = ctx(s);
    if (!r || r.phase !== 'guess' || r.out !== p.id) return;
    const g = clean(d.text);
    finish(r, g.toLowerCase() === r.word.toLowerCase(), g);
  }));

  s.on('restart_game', ok(() => {
    const [r, p] = ctx(s);
    if (!r || r.host !== p.id || r.phase !== 'results') return;
    r.phase = 'lobby';
    r.players.forEach(q => (q.ready = q.id === r.host));
    r.result = null;
    r.tally = null;
    r.imps = [];
    r.chat = [];
    push(r);
  }));

  s.on('disconnect', () => {
    const [r, p] = ctx(s);
    if (r) {
      p.online = false;
      p.sid = null;
      r.seen = Date.now();
      io.to(r.code).emit('player_disconnected', p.name);
      if (r.phase === 'clues' && r.order[r.turn] === p.id) {
        clearTimeout(r.t);
        next(r);
      } else {
        push(r);
      }
    }
  });
});

setInterval(() => {
  for (const c in rooms) {
    const r = rooms[c];
    if ([...r.players.values()].every(p => !p.online) && Date.now() - r.seen > 6e5) {
      clearTimeout(r.t);
      delete rooms[c];
    }
  }
}, 6e4);

srv.listen(process.env.PORT || 3000, () => console.log('Imposter on :' + (process.env.PORT || 3000)));