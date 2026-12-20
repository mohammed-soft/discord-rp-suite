/**
 * ⚡ Standalone Slash Commands Registration Script
 * Run: node deploy-commands.js
 */
require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const token = process.env.TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
    console.error('❌ Error: TOKEN or CLIENT_ID missing in .env');
    process.exit(1);
}

const commands = [];
const commandsPath = path.join(__dirname, 'src', 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    try {
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            commands.push(command.data.toJSON());
        }
    } catch (err) {
        console.error(`⚠️ Failed to load command ${file}:`, err.message);
    }
}

const rest = new REST().setToken(token);

(async () => {
    try {
        console.log(`🔄 Refreshing ${commands.length} application (/) commands...`);

        if (guildId) {
            const data = await rest.put(
                Routes.applicationGuildCommands(clientId, guildId),
                { body: commands }
            );
            console.log(`✅ Successfully reloaded ${data.length} guild slash commands for guild ${guildId}`);
        } else {
            const data = await rest.put(
                Routes.applicationCommands(clientId),
                { body: commands }
            );
            console.log(`✅ Successfully reloaded ${data.length} global slash commands.`);
        }
    } catch (error) {
        console.error('❌ Error deploying commands:', error);
    }
})();
