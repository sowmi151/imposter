const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const srv = http.createServer(app);
const io = new Server(srv);

app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const AVATARS = ['detective', 'astronaut', 'fox', 'panda', 'frog', 'cat', 'mystery'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const CHAT_PHASES = ['lobby', 'clues', 'discussion', 'voting', 'results'];

const PHASES = {
  LOBBY: 'lobby',
  CLUES: 'clues',
  DISCUSSION: 'discussion',
  VOTING: 'voting',
  GUESS: 'guess',
  RESULTS: 'results'
};

const WORD_BANKS = {
  Animals: [
    'Dog', 'Cat', 'Lion', 'Tiger', 'Elephant', 'Monkey', 'Rabbit', 'Horse', 'Cow', 'Goat',
    'Sheep', 'Pig', 'Duck', 'Hen', 'Eagle', 'Parrot', 'Crow', 'Peacock', 'Penguin', 'Owl',
    'Snake', 'Crocodile', 'Turtle', 'Frog', 'Fish', 'Shark', 'Whale', 'Dolphin', 'Octopus', 'Crab',
    'Spider', 'Ant', 'Bee', 'Butterfly', 'Mosquito', 'Bear', 'Deer', 'Fox', 'Wolf', 'Giraffe',
    'Zebra', 'Camel', 'Kangaroo', 'Panda', 'Gorilla', 'Squirrel', 'Rat', 'Bat', 'Donkey', 'Leopard'
  ],
  Food: [
    'Pizza', 'Burger', 'Dosa', 'Idli', 'Sambar', 'Rice', 'Biryani', 'Noodles', 'Pasta', 'Sandwich',
    'Chapati', 'Parotta', 'Poori', 'Pongal', 'Vada', 'Pani Puri', 'Samosa', 'Dhokla', 'Chicken', 'Fish',
    'Egg', 'Bread', 'Butter', 'Cheese', 'Milk', 'Curd', 'Ice Cream', 'Cake', 'Chocolate', 'Donut',
    'Biscuit', 'Popcorn', 'French Fries', 'Momos', 'Tacos', 'Salad', 'Soup', 'Apple', 'Banana', 'Mango',
    'Orange', 'Grapes', 'Watermelon', 'Pineapple', 'Strawberry', 'Coconut', 'Carrot', 'Potato', 'Tomato', 'Corn'
  ],
  Movies: [
    'Titanic', 'Avatar', 'Frozen', 'Jaws', 'Joker', 'Batman', 'Superman', 'Spider-Man', 'Iron Man', 'Avengers',
    'Harry Potter', 'Toy Story', 'Finding Nemo', 'Coco', 'Moana', 'Shrek', 'Kung Fu Panda', 'Minions', 'The Lion King', 'Jurassic Park',
    'Home Alone', 'Barbie', 'Oppenheimer', 'Interstellar', 'Inception', 'Cars', 'Up', 'Ratatouille', 'Zootopia', 'Despicable Me',
    'Inside Out', 'Doctor Strange', 'Black Panther', 'Thor', 'Deadpool', 'The Conjuring', 'Annabelle', 'IT', 'Scream', 'Insidious',
    'Kanchana', 'Ghilli', 'Leo', 'Master', 'Vikram', 'Jailer', 'Mersal', '3', 'Enthiran', 'Baahubali'
  ],
  Sports: [
    'Cricket', 'Football', 'Basketball', 'Volleyball', 'Tennis', 'Badminton', 'Hockey', 'Baseball', 'Rugby', 'Golf',
    'Boxing', 'Wrestling', 'Swimming', 'Running', 'Cycling', 'Skating', 'Kabaddi', 'Chess', 'Carrom', 'Table Tennis',
    'Archery', 'Shooting', 'Karate', 'Judo', 'Taekwondo', 'Gymnastics', 'Surfing', 'Rowing', 'Fencing', 'Weightlifting',
    'High Jump', 'Long Jump', 'Pole Vault', 'Marathon', 'Formula One', 'Racing', 'Horse Riding', 'Ice Hockey', 'Bowling', 'Snooker',
    'Squash', 'Handball', 'Dodgeball', 'Skipping', 'Rock Climbing', 'Water Polo', 'Sumo', 'Triathlon', 'Polo', 'Sprinting'
  ],
  Places: [
    'School', 'College', 'Hospital', 'Airport', 'Railway Station', 'Bus Stand', 'Beach', 'Park', 'Zoo', 'Cinema',
    'Shopping Mall', 'Supermarket', 'Restaurant', 'Hotel', 'Library', 'Museum', 'Temple', 'Church', 'Mosque', 'Bank',
    'ATM', 'Police Station', 'Fire Station', 'Post Office', 'Bakery', 'Playground', 'Stadium', 'Gym', 'Swimming Pool', 'Garden',
    'Farm', 'Forest', 'Mountain', 'Waterfall', 'River', 'Lake', 'Island', 'Desert', 'Cave', 'Village',
    'City', 'Bus', 'Train', 'Office', 'Factory', 'Salon', 'Petrol Bunk', 'Aquarium', 'Amusement Park', 'Ice Cream Shop'
  ],
  Technology: [
    'Mobile', 'Laptop', 'Computer', 'Keyboard', 'Mouse', 'Monitor', 'Printer', 'Speaker', 'Headphones', 'Earphones',
    'Charger', 'Battery', 'Camera', 'Television', 'Remote', 'Tablet', 'Smartwatch', 'Microphone', 'Drone', 'Robot',
    'Joystick', 'PlayStation', 'Xbox', 'Wi-Fi', 'Bluetooth', 'Internet', 'Google', 'YouTube', 'Instagram', 'WhatsApp',
    'Facebook', 'Gmail', 'Chrome', 'Safari', 'USB', 'Pendrive', 'Hard Disk', 'Memory Card', 'Projector', 'Scanner',
    'Router', 'Modem', 'Touchscreen', 'Calculator', 'Microchip', 'Server', 'Website', 'App', 'Password', 'AI'
  ],
  Celebrities: [
    'Cristiano Ronaldo', 'Lionel Messi', 'Neymar', 'Virat Kohli', 'MS Dhoni', 'Rohit Sharma', 'Hardik Pandya', 'Sachin Tendulkar', 'Jasprit Bumrah', 'Suryakumar Yadav',
    'Taylor Swift', 'Justin Bieber', 'Selena Gomez', 'Ariana Grande', 'Billie Eilish', 'Ed Sheeran', 'Rihanna', 'Shakira', 'Drake', 'Eminem',
    'Shah Rukh Khan', 'Salman Khan', 'Aamir Khan', 'Vijay', 'Ajith', 'Suriya', 'Dhanush', 'Rajinikanth', 'Kamal Haasan', 'Vikram',
    'Allu Arjun', 'Prabhas', 'Mahesh Babu', 'Ram Charan', 'Jr NTR', 'Deepika Padukone', 'Alia Bhatt', 'Samantha', 'Nayanthara', 'Rashmika Mandanna',
    'Katrina Kaif', 'Kareena Kapoor', 'Priyanka Chopra', 'Anushka Sharma', 'Kiara Advani', 'Tom Cruise', 'Leonardo DiCaprio', 'Dwayne Johnson', 'Robert Downey Jr.', 'Johnny Depp'
  ],
  Everyday: [
    'Brushing', 'Sleeping', 'Eating', 'Drinking', 'Walking', 'Running', 'Dancing', 'Singing', 'Cooking', 'Cleaning',
    'Bathing', 'Studying', 'Writing', 'Reading', 'Shopping', 'Driving', 'Swimming', 'Talking', 'Laughing', 'Crying',
    'Sneezing', 'Coughing', 'Exercising', 'Watching TV', 'Listening to Music', 'Taking Photos', 'Playing Games', 'Making Tea', 'Washing Clothes', 'Washing Dishes',
    'Ironing', 'Gardening', 'Painting', 'Drawing', 'Typing', 'Texting', 'Calling', 'Travelling', 'Waiting', 'Jumping',
    'Skipping', 'Stretching', 'Shaving', 'Applying Makeup', 'Combing Hair', 'Opening a Door', 'Locking a Door', 'Making a Bed', 'Feeding Pets', 'Watching Movies'
  ],
  Objects: [
    'Chair', 'Table', 'Bed', 'Pillow', 'Blanket', 'Bottle', 'Glass', 'Plate', 'Spoon', 'Fork',
    'Knife', 'Cup', 'Bucket', 'Mirror', 'Clock', 'Watch', 'Fan', 'Lamp', 'Bulb', 'Candle',
    'Umbrella', 'Bag', 'Wallet', 'Shoes', 'Slippers', 'Socks', 'Shirt', 'Pants', 'Hat', 'Sunglasses',
    'Comb', 'Toothbrush', 'Soap', 'Towel', 'Shampoo', 'Scissors', 'Pen', 'Pencil', 'Eraser', 'Notebook',
    'Ruler', 'Stapler', 'Key', 'Lock', 'Door', 'Window', 'Pillow', 'Suitcase', 'Dustbin', 'Broom'
  ],
  Random: [
    'Rainbow', 'Moon', 'Sun', 'Star', 'Cloud', 'Rain', 'Thunder', 'Lightning', 'Snow', 'Fire',
    'Ice', 'Wind', 'Shadow', 'Dream', 'Magic', 'Ghost', 'Vampire', 'Zombie', 'Alien', 'Dinosaur',
    'Treasure', 'Diamond', 'Gold', 'Silver', 'Crown', 'Castle', 'Dragon', 'Mermaid', 'Pirate', 'Robot',
    'Balloon', 'Bubble', 'Magnet', 'Mirror', 'Clock', 'Puzzle', 'Secret', 'Mystery', 'Adventure', 'Circus',
    'Festival', 'Wedding', 'Birthday', 'Christmas', 'Halloween', 'Camping', 'Picnic', 'Treasure Hunt', 'Time Machine', 'Superpower'
  ]
};

const CATEGORIES = Object.keys(WORD_BANKS);
const rooms = new Map();

// --- Utilities ---

function sanitizeText(value, maxLen = 200) {
  return String(value || '').replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateRoomCode() {
  let code;
  do {
    code = Array.from({ length: 6 }, () => ROOM_CODE_CHARS[crypto.randomInt(0, ROOM_CODE_CHARS.length)]).join('');
  } while (rooms.has(code));
  return code;
}

function clampImposterCount(requestedCount, playerCount) {
  const maxAllowed = Math.max(1, Math.floor((playerCount - 1) / 2));
  return Math.max(1, Math.min(Number(requestedCount) || 1, maxAllowed));
}

// --- Word & Role Selection ---

function drawFromBag(room, bagKey, pool) {
  const uniquePool = [...new Set(pool)];
  if (!uniquePool.length) return '';

  if (!Array.isArray(room.bags[bagKey]) || room.bags[bagKey].length === 0) {
    const nextDeck = shuffle(uniquePool);
    if (nextDeck.length > 1 && nextDeck[nextDeck.length - 1] === room.lastWord) {
      const swapIdx = crypto.randomInt(0, nextDeck.length - 1);
      [nextDeck[nextDeck.length - 1], nextDeck[swapIdx]] = [
        nextDeck[swapIdx],
        nextDeck[nextDeck.length - 1]
      ];
    }
    room.bags[bagKey] = nextDeck;
  }

  const picked = room.bags[bagKey].pop();
  room.lastWord = picked;
  return picked;
}

function pickWord(room) {
  const settings = room.s || {};
  const customWords = (settings.custom || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

  if (customWords.length) {
    return drawFromBag(room, 'custom', customWords);
  }

  let pool;
  if (!settings.cat || settings.cat === 'Random' || !WORD_BANKS[settings.cat]) {
    pool = CATEGORIES.flatMap(category => WORD_BANKS[category]);
  } else {
    pool = WORD_BANKS[settings.cat];
  }

  return drawFromBag(room, `${settings.cat || 'Random'}:${settings.diff || 'All'}`, pool);
}

function pickImposters(room, playerIds, count) {
  playerIds.forEach(id => {
    if (typeof room.impCounts[id] !== 'number') {
      room.impCounts[id] = 0;
    }
  });

  const tiers = new Map();
  shuffle(playerIds).forEach(id => {
    const timesAsImposter = room.impCounts[id] || 0;
    if (!tiers.has(timesAsImposter)) {
      tiers.set(timesAsImposter, []);
    }
    tiers.get(timesAsImposter).push(id);
  });

  const prioritizedIds = [...tiers.entries()]
    .sort((a, b) => a[0] - b[0])
    .flatMap(([, group]) => shuffle(group));

  const selected = prioritizedIds.slice(0, count);
  selected.forEach(id => {
    room.impCounts[id] = (room.impCounts[id] || 0) + 1;
  });

  return selected;
}

// --- Room View & State Helpers ---

function getOrderedPlayers(room) {
  return room.order
    .map((id, idx) => {
      const player = room.players.get(id);
      if (!player) return null;
      return {
        position: idx + 1,
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        online: player.online,
        isCurrent: idx === room.turn
      };
    })
    .filter(Boolean);
}

function buildPlayerView(room, player) {
  const isImposter = room.imps.includes(player.id);
  const inActiveGame = room.phase !== PHASES.LOBBY;
  const revealVoteDetails = [PHASES.GUESS, PHASES.RESULTS].includes(room.phase);
  const currentTurnId = room.order[room.turn] || null;
  const currentTurnPlayer = currentTurnId ? room.players.get(currentTurnId) : null;

  return {
    code: room.code,
    me: player.id,
    host: room.host,
    phase: room.phase,
    settings: room.s,
    cluesPerPlayer: room.s.cluesPerPlayer || 1,
    clueRound: room.clueRound || 1,
    players: [...room.players.values()].map(p => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      ready: p.ready,
      online: p.online,
      score: p.score
    })),
    role: inActiveGame ? (isImposter ? 'imposter' : 'normal') : null,
    word: inActiveGame && !isImposter ? room.word : null,
    turn: currentTurnId,
    turnName: currentTurnPlayer ? currentTurnPlayer.name : null,
    turnIndex: room.turn,
    order: room.order,
    clueOrder: getOrderedPlayers(room),
    clues: room.clues,
    deadline: room.deadline,
    commonChatDurationMs: (room.s.discSec || 60) * 1000,
    voted: Object.keys(room.votes),
    myVote: room.votes[player.id] || null,
    cands: room.cands,
    tally: revealVoteDetails ? room.tally : null,
    out: revealVoteDetails ? room.out : null,
    guessing: room.phase === PHASES.GUESS && isImposter && room.out === player.id,
    result: room.phase === PHASES.RESULTS ? room.result : null,
    chat: room.chat.slice(-100)
  };
}

function broadcastRoom(room) {
  room.players.forEach(player => {
    if (player.sid) {
      io.to(player.sid).emit('room_updated', buildPlayerView(room, player));
    }
  });
}

function setPhaseTimer(room, durationMs, onExpire) {
  clearTimeout(room.t);
  room.deadline = Date.now() + durationMs;
  room.t = setTimeout(onExpire, durationMs);
}

function destroyRoom(room) {
  clearTimeout(room.t);
  rooms.delete(room.code);
}

function getSocketContext(socket) {
  const { code, id } = socket.data || {};
  const room = rooms.get(code);
  if (!room || !room.players.has(id)) return [];
  return [room, room.players.get(id)];
}

// --- Game Phase Transitions ---

function advanceToNextOnlineTurn(room) {
  room.turn++;
  while (room.turn < room.order.length) {
    const nextId = room.order[room.turn];
    const nextPlayer = room.players.get(nextId);
    if (nextPlayer && nextPlayer.online) break;
    room.turn++;
  }
}

function startGame(room) {
  if (room.phase === PHASES.CLUES) return;

  const playerIds = [...room.players.keys()];
  const imposterCount = clampImposterCount(room.s.imps, playerIds.length);

  room.word = pickWord(room);
  room.imps = pickImposters(room, playerIds, imposterCount);
  room.order = shuffle(playerIds);
  room.clueRound = 1;
  room.turn = -1;
  advanceToNextOnlineTurn(room);

  room.clues = [];
  room.votes = {};
  room.tally = null;
  room.out = null;
  room.result = null;
  room.revoted = false;
  room.phase = PHASES.CLUES;

  const firstTurnMs = room.turn === 0 ? 45000 : 30000;
  setPhaseTimer(room, firstTurnMs, () => advanceClueOrDiscussion(room));
  broadcastRoom(room);
}

function advanceClueOrDiscussion(room) {
  advanceToNextOnlineTurn(room);

  if (room.turn >= room.order.length) {
    const targetRounds = room.s.cluesPerPlayer || 1;
    const currentRound = room.clueRound || 1;

    if (currentRound < targetRounds) {
      room.clueRound = currentRound + 1;
      room.turn = -1;
      advanceToNextOnlineTurn(room);

      if (room.turn < room.order.length) {
        setPhaseTimer(room, 30000, () => advanceClueOrDiscussion(room));
        broadcastRoom(room);
        return;
      }
    }

    room.phase = PHASES.DISCUSSION;
    setPhaseTimer(room, (room.s.discSec || 60) * 1000, () => startVoting(room));
  } else {
    setPhaseTimer(room, 30000, () => advanceClueOrDiscussion(room));
  }

  broadcastRoom(room);
}

function startVoting(room, candidates) {
  clearTimeout(room.t);
  room.phase = PHASES.VOTING;
  room.votes = {};
  room.cands = candidates || [...room.players.keys()];
  setPhaseTimer(room, 45000, () => tallyVotes(room));
  broadcastRoom(room);
}

function checkAllOnlineVoted(room) {
  if (room.phase !== PHASES.VOTING) return;

  const onlineEligible = [...room.players.values()]
    .filter(p => p.online && room.cands.includes(p.id))
    .map(p => p.id);

  const requiredVoters = onlineEligible.length > 0
    ? onlineEligible
    : [...room.players.values()].filter(p => p.online).map(p => p.id);

  if (requiredVoters.length > 0 && requiredVoters.every(id => Boolean(room.votes[id]))) {
    tallyVotes(room);
  }
}

function tallyVotes(room) {
  if (room.phase !== PHASES.VOTING) return;

  clearTimeout(room.t);
  room.deadline = null;

  const voteCounts = {};
  Object.values(room.votes).forEach(targetId => {
    if (room.cands.includes(targetId)) {
      voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    }
  });

  const highestVotes = Math.max(0, ...Object.values(voteCounts));
  const topCandidates = Object.keys(voteCounts).filter(id => voteCounts[id] === highestVotes);

  if (topCandidates.length > 1 && !room.revoted && highestVotes > 0) {
    room.revoted = true;
    return startVoting(room, topCandidates);
  }

  room.tally = voteCounts;
  const pool = topCandidates.length ? topCandidates : room.cands;
  room.out = pool[crypto.randomInt(0, pool.length)];

  if (room.imps.includes(room.out)) {
    room.phase = PHASES.GUESS;
    setPhaseTimer(room, 30000, () => finishRound(room, false));
  } else {
    finishRound(room, true);
  }

  broadcastRoom(room);
}

function finishRound(room, imposterWon, guess = null) {
  clearTimeout(room.t);
  room.deadline = null;
  room.phase = PHASES.RESULTS;
  room.result = {
    word: room.word,
    imps: room.imps,
    impWin: imposterWon,
    guess
  };

  room.players.forEach((player, id) => {
    if (room.imps.includes(id) === imposterWon) {
      player.score++;
    }
  });

  broadcastRoom(room);
}

// --- Socket Event Handlers ---

io.on('connection', socket => {
  let recentMessageTimes = [];

  const safeHandler = handler => (payload, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    try {
      handler(payload || {}, reply);
    } catch (err) {
      console.error('Socket handler error:', err);
      reply({ err: 'Something went wrong' });
    }
  };

  const bindSocketToPlayer = (room, player) => {
    player.sid = socket.id;
    player.online = true;
    socket.data = { code: room.code, id: player.id };
    socket.join(room.code);
    room.seen = Date.now();
  };

  socket.on('create_room', safeHandler((data, reply) => {
    const name = sanitizeText(data.name, 16);
    if (!name) return reply({ err: 'Enter a username' });

    const code = generateRoomCode();
    const hostId = crypto.randomUUID();
    const maxPlayers = Math.min(12, Math.max(3, Number(data.max) || 8));
    const settings = {
      max: maxPlayers,
      imps: clampImposterCount(data.imps, maxPlayers),
      cat: CATEGORIES.includes(data.cat) ? data.cat : 'Random',
      diff: DIFFICULTIES.includes(data.diff) ? data.diff : 'Easy',
      custom: sanitizeText(data.custom),
      discSec: Math.min(300, Math.max(15, Number(data.discSec) || 60)),
      cluesPerPlayer: Math.min(5, Math.max(1, Number(data.cluesPerPlayer) || 3))
    };

    const room = {
      code,
      host: hostId,
      s: settings,
      players: new Map(),
      phase: PHASES.LOBBY,
      order: [],
      imps: [],
      impCounts: { [hostId]: 0 },
      bags: {},
      lastWord: null,
      clues: [],
      clueRound: 1,
      votes: {},
      cands: [],
      revoted: false,
      chat: [],
      turn: 0,
      deadline: null,
      seen: Date.now(),
      t: null
    };

    const hostPlayer = {
      id: hostId,
      name,
      avatar: AVATARS.includes(data.avatar) ? data.avatar : 'mystery',
      ready: true,
      online: true,
      score: 0,
      sid: null
    };

    room.players.set(hostId, hostPlayer);
    rooms.set(code, room);
    bindSocketToPlayer(room, hostPlayer);

    reply({ code, token: hostId });
    broadcastRoom(room);
  }));

  socket.on('join_room', safeHandler((data, reply) => {
    const code = String(data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room) return reply({ err: 'Room not found. Check the code or link.' });

    const existingPlayer = data.token && room.players.get(data.token);
    if (existingPlayer) {
      bindSocketToPlayer(room, existingPlayer);
      io.to(room.code).emit('player_reconnected', existingPlayer.name);
      broadcastRoom(room);
      return reply({ code: room.code, token: existingPlayer.id });
    }

    if (data.token) {
      return reply({ err: 'Session expired', stale: 1 });
    }

    const name = sanitizeText(data.name, 16);
    if (!name) return reply({ err: 'Enter a username' });
    if (room.phase !== PHASES.LOBBY) return reply({ err: 'Game already started' });
    if (room.players.size >= room.s.max) return reply({ err: 'Room is full' });

    const nameTaken = [...room.players.values()].some(
      p => p.name.toLowerCase() === name.toLowerCase()
    );
    if (nameTaken) return reply({ err: 'Username already taken' });

    const playerId = crypto.randomUUID();
    room.impCounts[playerId] = 0;

    const newPlayer = {
      id: playerId,
      name,
      avatar: AVATARS.includes(data.avatar) ? data.avatar : 'cat',
      ready: false,
      online: true,
      score: 0,
      sid: null
    };

    room.players.set(playerId, newPlayer);
    bindSocketToPlayer(room, newPlayer);

    reply({ code: room.code, token: playerId });
    broadcastRoom(room);
  }));

  socket.on('player_ready', safeHandler(() => {
    const [room, player] = getSocketContext(socket);
    if (!room || room.phase !== PHASES.LOBBY) return;
    player.ready = !player.ready;
    broadcastRoom(room);
  }));

  socket.on('kick_player', safeHandler(data => {
    const [room, player] = getSocketContext(socket);
    if (!room || room.host !== player.id || room.phase !== PHASES.LOBBY || data.id === player.id) {
      return;
    }

    const target = room.players.get(data.id);
    if (!target) return;

    if (target.sid) io.to(target.sid).emit('kicked');
    room.players.delete(data.id);
    delete room.impCounts[data.id];
    broadcastRoom(room);
  }));

  socket.on('leave_room', safeHandler(() => {
    const [room, player] = getSocketContext(socket);
    if (!room) return;

    socket.leave(room.code);
    room.players.delete(player.id);
    delete room.impCounts[player.id];

    if (room.host === player.id) {
      room.host = [...room.players.keys()][0] || null;
    }

    if (!room.players.size) {
      destroyRoom(room);
    } else {
      if (room.phase === PHASES.VOTING) checkAllOnlineVoted(room);
      broadcastRoom(room);
    }

    socket.data = {};
  }));

  socket.on('start_game', safeHandler((data, reply) => {
    const [room, player] = getSocketContext(socket);
    if (!room || room.host !== player.id || room.phase !== PHASES.LOBBY) return;

    const allPlayers = [...room.players.values()];
    if (allPlayers.length < 3) return reply({ err: 'Need at least 3 players' });
    if (allPlayers.some(p => !p.ready)) return reply({ err: 'Everyone must be ready' });

    startGame(room);
  }));

  socket.on('send_chat_message', safeHandler((data, reply) => {
    const [room, player] = getSocketContext(socket);
    const text = sanitizeText(data.text);
    const now = Date.now();

    recentMessageTimes = recentMessageTimes.filter(ts => now - ts < 5000);
    if (!room || !text) return reply({ err: 'Message cannot be empty' });
    if (recentMessageTimes.length >= 6) return reply({ err: 'Slow down—too many messages' });
    if (!CHAT_PHASES.includes(room.phase)) return reply({ err: 'Chat unavailable right now' });

    recentMessageTimes.push(now);
    room.chat.push({
      ch: room.phase === PHASES.LOBBY ? 'lobby' : 'game',
      id: player.id,
      name: player.name,
      avatar: player.avatar,
      phase: room.phase,
      t: now,
      text
    });

    broadcastRoom(room);
    reply({ ok: true });
  }));

  socket.on('typing', safeHandler(() => {
    const [room, player] = getSocketContext(socket);
    if (room) socket.to(room.code).emit('typing', player.name);
  }));

  socket.on('submit_clue', safeHandler((data, reply) => {
    const [room, player] = getSocketContext(socket);
    if (!room || room.phase !== PHASES.CLUES || room.order[room.turn] !== player.id) {
      return reply({ err: 'Not your clue turn' });
    }

    const clueText = sanitizeText(data.text, 60);
    if (!clueText) return reply({ err: 'Enter a clue' });

    const isImposter = room.imps.includes(player.id);
    if (!isImposter && room.word && clueText.toLowerCase().includes(room.word.toLowerCase())) {
      return reply({ err: "Don't reveal the secret word!" });
    }

    room.clues.push({
      id: player.id,
      name: player.name,
      avatar: player.avatar,
      text: clueText,
      round: room.clueRound || 1
    });

    clearTimeout(room.t);
    advanceClueOrDiscussion(room);
    reply({ ok: true });
  }));

  socket.on('submit_vote', safeHandler((data, reply) => {
    const [room, player] = getSocketContext(socket);
    if (
      !room ||
      room.phase !== PHASES.VOTING ||
      room.votes[player.id] ||
      data.id === player.id ||
      !room.cands.includes(data.id) ||
      !room.players.has(data.id)
    ) {
      return reply({ err: 'Invalid vote' });
    }

    room.votes[player.id] = data.id;

    const allOnline = [...room.players.values()].filter(p => p.online);
    if (allOnline.every(p => Boolean(room.votes[p.id]))) {
      tallyVotes(room);
    } else {
      broadcastRoom(room);
    }

    reply({ ok: true });
  }));

  socket.on('guess_word', safeHandler(data => {
    const [room, player] = getSocketContext(socket);
    if (!room || room.phase !== PHASES.GUESS || room.out !== player.id) return;

    const guess = sanitizeText(data.text);
    const matchedWord = guess.toLowerCase() === String(room.word || '').toLowerCase();
    finishRound(room, matchedWord, guess);
  }));

  socket.on('restart_game', safeHandler(() => {
    const [room, player] = getSocketContext(socket);
    if (!room || room.host !== player.id || room.phase !== PHASES.RESULTS) return;

    room.phase = PHASES.LOBBY;
    room.players.forEach(p => {
      p.ready = p.id === room.host;
    });
    room.result = null;
    room.tally = null;
    room.votes = {};
    room.imps = [];
    room.chat = [];
    broadcastRoom(room);
  }));

  socket.on('disconnect', () => {
    const [room, player] = getSocketContext(socket);
    if (!room) return;

    player.online = false;
    player.sid = null;
    room.seen = Date.now();
    io.to(room.code).emit('player_disconnected', player.name);

    if (room.phase === PHASES.CLUES && room.order[room.turn] === player.id) {
      clearTimeout(room.t);
      advanceClueOrDiscussion(room);
    } else if (room.phase === PHASES.VOTING) {
      checkAllOnlineVoted(room);
      broadcastRoom(room);
    } else {
      broadcastRoom(room);
    }
  });
});

// Clean up abandoned offline rooms every 60 seconds
setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    const allOffline = [...room.players.values()].every(p => !p.online);
    if (allOffline && now - room.seen > 600000) {
      destroyRoom(room);
    }
  }
}, 60000);

srv.listen(PORT, () => {
  console.log(`Imposter on :${PORT}`);
});