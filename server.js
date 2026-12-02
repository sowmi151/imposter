const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const srv = http.createServer(app);
const io = new Server(srv);
app.use(express.static('public'));

const W = {
  Animals: [
    'Chameleon', 'Platypus', 'Narwhal', 'Flamingo', 'Sloth', 'Hedgehog', 'Axolotl', 'Capybara', 'Peacock', 'Octopus',
    'Seahorse', 'Ostrich', 'Armadillo', 'Porcupine', 'Jellyfish', 'Raccoon', 'Walrus', 'Meerkat', 'Pelicans', 'Koala',
    'Kangaroo', 'Cheetah', 'Hippopotamus', 'Rhinoceros', 'Giraffe', 'Zebra', 'Penguin', 'Toucan', 'Albatross', 'Scorpion',
    'Tarantula', 'Praying Mantis', 'Firefly', 'Dragonfly', 'Ladybug', 'Caterpillar', 'Pufferfish', 'Swordfish', 'Hammerhead Shark', 'Stingray',
    'Manatee', 'Beluga Whale', 'Red Panda', 'Lemur', 'Orangutan', 'Baboon', 'Hyena', 'Wolverine', 'Badger', 'Beaver'
  ],
  Food: [
    'Croissant', 'Dumpling', 'Tiramisu', 'Guacamole', 'Pretzel', 'Fondue', 'Sushi', 'Lasagna', 'Sourdough', 'Espresso',
    'Baklava', 'Churros', 'Hummus', 'Bruschetta', 'Poutine', 'Kimchi', 'Falafel', 'Ceviche', 'Macaron', 'Crème Brûlée',
    'Waffle', 'Pancake', 'Cinnamon Roll', 'Bagel', 'Nachos', 'Quesadilla', 'Burrito', 'Paella', 'Risotto', 'Gnocchi',
    'Ravioli', 'Ramen', 'Pho', 'Pad Thai', 'Spring Roll', 'Samosa', 'Biryani', 'Naan', 'Kebab', 'Cheesecake',
    'Brownie', 'Cotton Candy', 'Popcorn', 'Marshmallow', 'Pistachio', 'Artichoke', 'Pomegranate', 'Dragonfruit', 'Durian', 'Avocado'
  ],
  Movies: [
    'Inception', 'Titanic', 'Jurassic Park', 'The Godfather', 'Avatar', 'Gladiator', 'Interstellar', 'The Matrix', 'Toy Story', 'Finding Nemo',
    'Shrek', 'Frozen', 'The Lion King', 'Jaws', 'Psycho', 'The Shining', 'Ghostbusters', 'Back to the Future', 'Indiana Jones', 'Star Wars',
    'Harry Potter', 'The Lord of the Rings', 'Pirates of the Caribbean', 'The Dark Knight', 'Spider-Man', 'Iron Man', 'Black Panther', 'Deadpool', 'Joker', 'Oppenheimer',
    'Barbie', 'La La Land', 'Parasite', 'Spirited Away', 'Pulp Fiction', 'Forrest Gump', 'Fight Club', 'The Truman Show', 'Cast Away', 'Up',
    'WALL-E', 'Ratatouille', 'Coco', 'Monsters Inc.', 'Mean Girls', 'Clueless', 'Home Alone', 'Elf', 'The Wizard of Oz', 'Casablanca'
  ],
  Sports: [
    'Archery', 'Badminton', 'Fencing', 'Curling', 'Water Polo', 'Decathlon', 'Cricket', 'Rugby', 'Lacrosse', 'Squash',
    'Table Tennis', 'Gymnastics', 'Figure Skating', 'Speed Skating', 'Bobsled', 'Snowboarding', 'Skiing', 'Surfing', 'Skateboarding', 'Rock Climbing',
    'Boxing', 'Wrestling', 'Judo', 'Taekwondo', 'Karate', 'Sumo', 'Golf', 'Polo', 'Equestrian', 'Rowing',
    'Kayaking', 'Sailing', 'Diving', 'Synchronized Swimming', 'Triathlon', 'Marathon', 'Pole Vault', 'High Jump', 'Shot Put', 'Javelin',
    'Discus', 'Hammer Throw', 'Bowling', 'Darts', 'Billiards', 'Snooker', 'Cycling', 'Motocross', 'Formula 1', 'Parkour'
  ],
  Places: [
    'Lighthouse', 'Laundromat', 'Observatory', 'Greenhouse', 'Aquarium', 'Planetarium', 'Amusement Park', 'Haunted House', 'Treehouse', 'Igloo',
    'Castle', 'Dungeon', 'Catacombs', 'Pyramid', 'Colosseum', 'Volcano', 'Glacier', 'Oasis', 'Canyon', 'Waterfall',
    'Archipelago', 'Peninsula', 'Swamp', 'Rainforest', 'Tundra', 'Subway Station', 'Airport Lounge', 'Customs', 'Drive-Thru', 'Rooftop',
    'Basement', 'Attic', 'Elevator', 'Escalator', 'Waiting Room', 'Detention', "Principal's Office", 'Library', 'Museum', 'Art Gallery',
    'Opera House', 'Drive-In Theater', 'Bowling Alley', 'Arcade', 'Casino', 'Spa', 'Sauna', 'Campsite', 'Pier', 'Marina'
  ],
  Technology: [
    'Bluetooth', 'Hologram', 'Firewall', 'Algorithm', 'Microchip', 'Drone', '3D Printer', 'Virtual Reality', 'Augmented Reality', 'Smart Watch',
    'Wireless Charger', 'Power Bank', 'USB Drive', 'Hard Drive', 'Motherboard', 'Graphics Card', 'Wi-Fi Router', 'VPN', 'Cloud Storage', 'Podcast',
    'Livestream', 'QR Code', 'Barcode', 'GPS', 'Satellite', 'Telescope', 'Microscope', 'Sonar', 'Radar', 'Laser',
    'Fiber Optics', 'Solar Panel', 'Wind Turbine', 'Electric Vehicle', 'Autopilot', 'Chatbot', 'Deepfake', 'Encryption', 'Password', 'CAPTCHA',
    'Cookie', 'Browser', 'Operating System', 'Spreadsheet', 'Touchscreen', 'Stylus', 'Webcam', 'Subwoofer', 'Noise-Canceling Headphones', 'Smartwatch'
  ],
  Celebrities: [
    'Beyoncé', 'Taylor Swift', 'Keanu Reeves', 'Dwayne Johnson', 'Leonardo DiCaprio', 'Tom Cruise', 'Will Smith', 'Johnny Depp', 'Brad Pitt', 'Angelina Jolie',
    'Rihanna', 'Lady Gaga', 'Adele', 'Ed Sheeran', 'Justin Bieber', 'Drake', 'Eminem', 'Snoop Dogg', 'Oprah Winfrey', 'Ellen DeGeneres',
    'Gordon Ramsay', 'David Beckham', 'Cristiano Ronaldo', 'Lionel Messi', 'LeBron James', 'Serena Williams', 'Usain Bolt', 'Michael Jordan', 'Tiger Woods', 'Shah Rukh Khan',
    'Priyanka Chopra', 'Jackie Chan', 'Arnold Schwarzenegger', 'Morgan Freeman', 'Samuel L. Jackson', 'Meryl Streep', 'Tom Hanks', 'Ryan Reynolds', 'Zendaya', 'Timothée Chalamet',
    'Billie Eilish', 'Ariana Grande', 'Bruno Mars', 'Elton John', 'Madonna', 'Elvis Presley', 'Michael Jackson', 'Marilyn Monroe', 'Albert Einstein', 'Elon Musk'
  ],
  Everyday: [
    'Traffic Jam', 'Small Talk', 'Rush Hour', 'Alarm Clock', 'Snooze Button', 'Morning Coffee', 'Commute', 'Grocery Shopping', 'Laundry Day', 'Dishwashing',
    'Vacuuming', 'Bedtime', 'Daydreaming', 'Procrastination', 'Brain Freeze', 'Deja Vu', 'Hiccups', 'Yawning', 'Sneezing', 'Goosebumps',
    'Sunburn', 'Jet Lag', 'Homesickness', 'Nostalgia', 'Gossip', 'Inside Joke', 'Awkward Silence', 'Eye Contact', 'Handshake', 'High Five',
    'Fist Bump', 'Parallel Parking', 'Jaywalking', 'Window Shopping', 'Impulse Buying', 'Spring Cleaning', 'Meal Prep', 'Leftovers', 'Takeout', 'Delivery',
    'Tipping', 'Receipt', 'Warranty', 'Password Reset', 'Autocorrect', 'Spam Email', 'Voicemail', 'Hold Music', 'Elevator Pitch', 'Weekend'
  ],
  Objects: [
    'Stapler', 'Paperclip', 'Hourglass', 'Compass', 'Kaleidoscope', 'Binoculars', 'Magnifying Glass', 'Padlock', 'Keychain', 'Umbrella',
    'Shoelace', 'Zipper', 'Safety Pin', 'Thimble', 'Sewing Needle', 'Measuring Tape', 'Spirit Level', 'Wrench', 'Screwdriver', 'Pliers',
    'Duct Tape', 'Superglue', 'Sandpaper', 'Paintbrush', 'Easel', 'Bookmark', 'Highlighter', 'Eraser', 'Sharpener', 'Protractor',
    'Abacus', 'Metronome', 'Tuning Fork', 'Harmonica', 'Tambourine', 'Snow Globe', 'Lava Lamp', 'Dreamcatcher', 'Wind Chime', 'Sundial',
    'Weathervane', 'Scarecrow', 'Hammock', 'Beanbag', 'Coaster', 'Corkscrew', 'Nutcracker', 'Whisk', 'Colander', 'Rolling Pin'
  ],
  Random: [
    'Mirage', 'Labyrinth', 'Avalanche', 'Eclipse', 'Quicksand', 'Constellation', 'Time Capsule', 'Treasure Map', 'Message in a Bottle', 'Secret Passage',
    'Trapdoor', 'Boomerang', 'Frisbee', 'Yo-Yo', "Rubik's Cube", 'Jigsaw Puzzle', 'Tarot Cards', 'Crystal Ball', 'Ouija Board', 'Fortune Cookie',
    'Piñata', 'Confetti', 'Fireworks', 'Sparkler', 'Spotlight', 'Megaphone', 'Walkie-Talkie', 'Periscope', 'Submarines', 'Hot Air Balloon',
    'Parachute', 'Jetpack', 'Hovercraft', 'Gondola', 'Rickshaw', 'Unicycle', 'Tandem Bike', 'Pogo Stick', 'Trampoline', 'Tightrope',
    'Juggling Pins', 'Magic Wand', 'Top Hat', 'Cloak', 'Monocle', 'Pocket Watch', 'Typewriter', 'Cassette Tape', 'Vinyl Record', 'Jukebox'
  ]
};

const ALL_CATEGORIES = Object.keys(W);
const rooms = {};
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const AVS = ['detective', 'astronaut', 'fox', 'panda', 'frog', 'cat', 'mystery'];
const clean = s => String(s || '').replace(/[<>]/g, '').trim().slice(0, 200);

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawFromBag(r, key, pool) {
  if (!r.bags) r.bags = {};
  const cleanPool = [...new Set(pool)];
  if (!cleanPool.length) return '';
  if (!Array.isArray(r.bags[key]) || r.bags[key].length === 0) {
    let nextDeck = shuffle(cleanPool);
    if (nextDeck.length > 1 && nextDeck[nextDeck.length - 1] === r.lastWord) {
      const swapIdx = crypto.randomInt(0, nextDeck.length - 1);
      [nextDeck[nextDeck.length - 1], nextDeck[swapIdx]] = [
        nextDeck[swapIdx],
        nextDeck[nextDeck.length - 1]
      ];
    }
    r.bags[key] = nextDeck;
  }
  const picked = r.bags[key].pop();
  r.lastWord = picked;
  return picked;
}

function pickWord(r) {
  const s = r.s || {};
  const customList = (s.custom || '')
    .split(',')
    .map(x => x.trim())
    .filter(Boolean);
  if (customList.length) {
    return drawFromBag(r, 'custom', customList);
  }

  let pool;
  if (s.cat === 'Random' || !W[s.cat]) {
    pool = ALL_CATEGORIES.flatMap(cat => W[cat]);
  } else {
    const base = W[s.cat];
    if (s.diff === 'Easy') pool = base.slice(0, 20);
    else if (s.diff === 'Medium') pool = base.slice(15, 35);
    else if (s.diff === 'Hard') pool = base.slice(30, 50);
    else pool = base;
  }

  return drawFromBag(r, `${s.cat || 'Random'}:${s.diff || 'All'}`, pool);
}

function pickImposters(r, ids, count) {
  if (!r.impCounts) r.impCounts = {};
  ids.forEach(id => {
    if (typeof r.impCounts[id] !== 'number') r.impCounts[id] = 0;
  });

  // Group players by fewest times they've been imposter, shuffle each tier with Fisher-Yates
  const byCount = new Map();
  shuffle(ids).forEach(id => {
    const c = r.impCounts[id] || 0;
    if (!byCount.has(c)) byCount.set(c, []);
    byCount.get(c).push(id);
  });

  const orderedPool = [...byCount.entries()]
    .sort((a, b) => a[0] - b[0])
    .flatMap(([, group]) => shuffle(group));

  const chosen = orderedPool.slice(0, count);
  chosen.forEach(id => {
    r.impCounts[id] = (r.impCounts[id] || 0) + 1;
  });
  return chosen;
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
  if (r.phase === 'clues') return;
  const ids = [...r.players.keys()];
  r.word = pickWord(r);
  const n = Math.max(1, Math.min(r.s.imps, Math.floor((ids.length - 1) / 2)));
  r.imps = pickImposters(r, ids, n);
  r.order = shuffle(ids);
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
  clearTimeout(r.t);
  r.phase = 'voting';
  r.votes = {};
  r.cands = c || [...r.players.keys()];
  timer(r, 45000, () => tally(r));
  push(r);
}

function checkAllOnlineVoted(r) {
  if (r.phase !== 'voting') return;
  const onlineIds = [...r.players.values()]
    .filter(q => q.online && r.cands.includes(q.id))
    .map(q => q.id);
  const votersNeeded = onlineIds.length > 0
    ? onlineIds
    : [...r.players.values()].filter(q => q.online).map(q => q.id);

  if (votersNeeded.length > 0 && votersNeeded.every(id => Boolean(r.votes[id]))) {
    tally(r);
  }
}

function tally(r) {
  if (r.phase !== 'voting') return;
  clearTimeout(r.t);
  r.deadline = null;
  const t = {};
  Object.values(r.votes).forEach(v => {
    if (r.cands.includes(v)) t[v] = (t[v] || 0) + 1;
  });
  const m = Math.max(0, ...Object.values(t));
  const top = Object.keys(t).filter(k => t[k] === m);
  if (top.length > 1 && !r.revoted && m > 0) {
    r.revoted = true;
    return vote(r, top);
  }
  r.tally = t;
  const pool = top.length ? top : r.cands;
  r.out = pool[crypto.randomInt(0, pool.length)];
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
  r.deadline = null;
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
      c = Array.from({ length: 6 }, () => CH[crypto.randomInt(0, CH.length)]).join('');
    } while (rooms[c]);
    const name = clean(d.name).slice(0, 16);
    if (!name) return a({ err: 'Enter a username' });
    const id = crypto.randomUUID();
    const discSec = Math.min(300, Math.max(15, Number(d.discSec) || 60));
    const cluesPerPlayer = Math.min(5, Math.max(1, Number(d.cluesPerPlayer) || 3));
    const cat = ALL_CATEGORIES.includes(d.cat) ? d.cat : 'Random';
    const diff = ['Easy', 'Medium', 'Hard'].includes(d.diff) ? d.diff : 'Easy';

    const r = (rooms[c] = {
      code: c,
      host: id,
      s: {
        max: Math.min(12, Math.max(3, +d.max || 8)),
        imps: Math.max(1, +d.imps || 1),
        cat,
        diff,
        custom: clean(d.custom),
        discSec,
        cluesPerPlayer
      },
      players: new Map(),
      phase: 'lobby',
      order: [],
      imps: [],
      impCounts: { [id]: 0 },
      bags: {},
      lastWord: null,
      clues: [],
      clueRound: 1,
      votes: {},
      cands: [],
      revoted: false,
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
    const id = crypto.randomUUID();
    r.impCounts[id] = 0;
    const p = { id, name, avatar: AVS.includes(d.avatar) ? d.avatar : 'cat', ready: false, online: true, score: 0 };
    r.players.set(id, p);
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
      if (k.sid) io.to(k.sid).emit('kicked');
      r.players.delete(d.id);
      if (r.impCounts) delete r.impCounts[d.id];
      push(r);
    }
  }));

  s.on('leave_room', ok(() => {
    const [r, p] = ctx(s);
    if (!r) return;
    s.leave(r.code);
    r.players.delete(p.id);
    if (r.impCounts) delete r.impCounts[p.id];
    if (r.host === p.id) r.host = [...r.players.keys()][0];
    if (!r.players.size) {
      clearTimeout(r.t);
      delete rooms[r.code];
    } else {
      if (r.phase === 'voting') checkAllOnlineVoted(r);
      push(r);
    }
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
    const onlineVoters = [...r.players.values()].filter(q => q.online && q.id !== d.id || (q.online && r.votes[q.id]));
    void onlineVoters;
    const allOnline = [...r.players.values()].filter(q => q.online);
    if (allOnline.every(q => Boolean(r.votes[q.id]))) {
      tally(r);
    } else {
      push(r);
    }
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
    r.votes = {};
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
      } else if (r.phase === 'voting') {
        checkAllOnlineVoted(r);
        push(r);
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