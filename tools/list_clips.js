// Prints every sound the game needs as JSON: { "folder/name": "Arabic text" }
process.stdout.write(JSON.stringify(require('../js/data.js').clips()));
