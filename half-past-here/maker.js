// Makes new days off the main thread, because proving one can be won takes a moment.
import { daily, overtime } from './levels.js';
onmessage = e => postMessage({ want: e.data, day: e.data.daily ? daily(new Date(e.data.daily)) : overtime(e.data.overtime) });
