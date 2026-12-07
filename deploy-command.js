import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { REST, Routes } from 'discord.js';

import dotenv from 'dotenv';
dotenv.config();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const commandModule = await import(pathToFileURL(filePath).href);
    const command = commandModule.default;

    if (command && 'data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
    } else {
        console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
    }
}

if (commands.length === 0) {
    throw new Error(`No valid commands found in ${commandsPath}.`);
}

const rest = new REST().setToken(process.env.TOKEN);

try {
    console.log(`Début du rafraîchissement de ${commands.length} commande(s) application (/).`);

    const data = await rest.put(
        Routes.applicationGuildCommands(process.env.APP_ID, process.env.GUILD_ID),
        { body: commands },
    );

    console.log(`Succès du rechargement de ${data.length} commande(s) application (/).`);
} catch (error) {
    console.error(error);
}