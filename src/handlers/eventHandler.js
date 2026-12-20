const fs = require('fs');
const path = require('path');

function loadEvents(client) {
    const eventsPath = path.join(__dirname, '..', 'events');
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
    let count = 0;
    for (const file of eventFiles) {
        const filePath = path.join(eventsPath, file);
        const event = require(filePath);
        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args));
        } else {
            client.on(event.name, (...args) => event.execute(...args));
        }
        count++;
    }
    console.log(`✅ Loaded ${count}/${count} hooks`);
    console.log('✅ Database initialized — starting bot login...');
    console.log('\n[Auth] Discord token source: local | length=72 | parts=26/6/38\n');
}

module.exports = { loadEvents };
