const { setTimeout: sleep } = require('node:timers/promises');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qr = require('qrcode-terminal');

const { VQ_API = 'http://localhost:3000', VQ_TOKEN, VQ_CONTACTS = '' } = process.env;
if (!VQ_TOKEN || !VQ_CONTACTS) throw new Error('Set VQ_TOKEN and VQ_CONTACTS in .env');
// "2348012345678=Ada,1234@lid=Tobi" -> ID -> contact name
const contacts = new Map(VQ_CONTACTS.split(',').map(pair => {
  const [id, name] = pair.split('=').map(s => s.trim());
  return [id.includes('@') ? id : `${id}@c.us`, name];
}));
// Messages you should answer yourself. A keyword list, so it will miss things.
const SENSITIVE = /\b(money|send me|pay|loan|account|password|otp|urgent|emergency|hospital|promise|meet)\b|₦|\$/i;
const startedAt = Date.now() / 1000;

async function api(path, body) {
  const res = await fetch(VQ_API + path, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${VQ_TOKEN}`, 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(res.status === 401 ? 'Token expired or wrong: update VQ_TOKEN' : `API returned ${res.status}`);
  return res.json();
}

const client = new Client({ authStrategy: new LocalAuth() });
client.on('qr', code => qr.generate(code, { small: true }));
client.on('ready', () => console.log('Bot ready'));

const WAIT_MS = Number(process.env.VQ_WAIT_MS ?? 8000); // quiet time before replying
const pending = new Map(); // chat ID -> { msgs, timer }

client.on('message', msg => {
  if (msg.type !== 'chat' || msg.timestamp < startedAt) return;
  const sender = contacts.get(msg.from);
  if (!sender) return console.log('Ignored (not listed):', msg.from);
  const entry = pending.get(msg.from) ?? { msgs: [] };
  pending.set(msg.from, entry);
  entry.msgs.push(msg);
  clearTimeout(entry.timer);
  entry.timer = setTimeout(() => answer(msg.from, sender, entry), WAIT_MS);
});

async function recentHistory(batch) {
  try {
    const chat = await batch[0].getChat();
    const skip = new Set(batch.map(m => m.id._serialized));
    return (await chat.fetchMessages({ limit: batch.length + 12 }))
      .filter(m => m.type === 'chat' && m.body.trim() && !skip.has(m.id._serialized))
      .slice(-12)
      .map(m => ({ fromMe: m.fromMe, text: m.body.slice(0, 1000) }));
  } catch (err) {
    console.error('Could not load chat history:', err.message);
    return [];
  }
}

async function answer(from, sender, entry) {
  const batch = [...entry.msgs];
  // True once a newer message arrives; its own timer then answers the whole group.
  const outdated = () => pending.get(from) !== entry || entry.msgs.length !== batch.length;
  const done = () => { if (!outdated()) pending.delete(from); };
  const text = batch.map(m => m.body).join('\n');
  if (SENSITIVE.test(text)) {
    done();
    return console.log(`Answer ${sender} yourself (sensitive message)`);
  }
  try {
    const history = await recentHistory(batch);
    const { reply, reason } = await api('/api/personal/incoming', {
      sender, text: text.slice(-4000), history, dedupeKey: batch.at(-1).id._serialized,
    });
    if (outdated()) return;
    if (!reply) { done(); return console.log(`No reply for ${sender}: ${reason ?? 'none returned'}`); }
    await sleep(1000 + Math.random() * 4000); // 1-5s
    const { settings } = await api('/api/settings'); // paused while waiting?
    if (outdated()) return;
    done();
    if (!settings.autoReplyEnabled || settings.defaultReplyMode !== 'automatic') return;
    await client.sendMessage(from, reply);
    console.log(`Replied to ${sender} (${batch.length} message(s))`);
  } catch (err) {
    done();
    console.error(err.message);
  }
}

client.initialize();
