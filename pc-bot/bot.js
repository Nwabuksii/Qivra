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

client.on('message', async msg => {
  if (msg.type !== 'chat' || msg.timestamp < startedAt) return;
  const sender = contacts.get(msg.from);
  if (!sender) return console.log('Ignored (not listed):', msg.from);
  if (SENSITIVE.test(msg.body)) return console.log(`Answer ${sender} yourself (sensitive message)`);
  try {
    const { reply, reason } = await api('/api/personal/incoming', { sender, text: msg.body, dedupeKey: msg.id._serialized });
    if (!reply) return console.log(`No reply for ${sender}: ${reason ?? 'none returned'}`);
    await sleep(1000 + Math.random() * 4000); // 1-5s
    const { settings } = await api('/api/settings'); // paused while waiting?
    if (!settings.autoReplyEnabled || settings.defaultReplyMode !== 'automatic') return;
    await client.sendMessage(msg.from, reply);
    console.log(`Replied to ${sender}`);
  } catch (err) {
    console.error(err.message);
  }
});

client.initialize();
