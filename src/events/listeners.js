const appEvents = require('./appEvents');

appEvents.on('user:registered', (u) => console.log(`[event] New user registered: ${u.username}`));
appEvents.on('user:login', (u) => console.log(`[event] User logged in: ${u.username}`));
appEvents.on('note:created', (n) => console.log(`[event] Note created: "${n.title}"`));
appEvents.on('note:updated', (n) => console.log(`[event] Note updated: "${n.title}"`));
appEvents.on('note:deleted', (id) => console.log(`[event] Note deleted: ${id}`));
appEvents.on('chat:message', (m) => console.log(`[${m.room}] ${m.username}: ${m.text}`));
