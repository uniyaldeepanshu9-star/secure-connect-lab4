const EventEmitter = require('events');

// Single shared emitter for app-wide events
class AppEvents extends EventEmitter {}
module.exports = new AppEvents();
