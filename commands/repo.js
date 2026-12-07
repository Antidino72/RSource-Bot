import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('github')
        .setDescription('Affiche les informations en direct des dépôts GitHub de RSource')
        .addStringOption(option =>
            option
                .setName("repo")
                .setDescription("Choisis le dépôt à afficher")
                .setRequired(true)
                .addChoices(
                    { name: 'javascript', value: 'RJavascript' },
                    { name: 'hub', value: 'RSource-Hub' },
                    { name : "engine", value : "RSource"},
                    { name: 'bot', value: 'RSource-Bot' }
                )
        ),

    async execute(interaction) {
        // On met la réponse en attente (defer) car la requête vers GitHub peut prendre 1 
        await interaction.deferReply({ ephemeral: true });

        const repoName = interaction.options.getString('repo');
        
       
        const owner = 'Antidino72'; 
        const apiUrl = `https://api.github.com/repos/${owner}/${repoName}`;

        try {
            // Appel à l'API GitHub
            const response = await fetch(apiUrl, {
                headers: {
                    'Accept': 'application/vnd.github.v3+json',
                    'User-Agent': 'RSource-Discord-Bot' // Obligatoire pour l'API GitHub
                }
            });

            if (!response.ok) {
                throw new Error(`Erreur API GitHub : ${response.status}`);
            }

            const data = await response.json();

            // Création de l'embed avec les données récupérées automatiquement
            const embed = new EmbedBuilder()
                .setTitle(`📂 ${data.full_name}`)
                .setURL(data.html_url)
                .setDescription(data.description || '*Aucune description renseignée sur GitHub.*')
                .setColor(0x2b3137) // Couleur sombre style GitHub
                .setThumbnail(data.owner.avatar_url) // Affiche l'avatar du compte/organisation
                .addFields(
                    { name: '💻 Langage', value: data.language || 'Non spécifié', inline: true },
                    { name: '⭐ Étoiles', value: `${data.stargazers_count}`, inline: true },
                    { name: '🍴 Forks', value: `${data.forks_count}`, inline: true },
                    { name: '🔗 Lien direct', value: `[Accéder au dépôt sur GitHub](${data.html_url})` }
                )
                .setTimestamp(new Date(data.updated_at)) // Date de dernière mise à jour du dépôt
                .setFooter({ text: 'Dernière mise à jour', iconURL: interaction.client.user.displayAvatarURL() });

            await interaction.editReply({ embeds: [embed]});

        } catch (error) {
            console.error(error);
            await interaction.editReply({ 
                content: `❌ Impossible de récupérer les informations pour le dépôt **${repoName}**. Vérifie que le dépôt est bien public.` 
            });
        }
    },
};