require("dotenv").config();
const { 
    Client, 
    GatewayIntentBits, 
    Partials,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    EmbedBuilder,
    PermissionsBitField
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ],
    partials: [Partials.Channel]
});

// IDs dos cargos que terão acesso aos tickets
const STAFF_ROLES = ["1162548930668679240", "1439865073345626133"];

client.once("ready", () => {
    console.log(`🤖 Bot online como ${client.user.tag}`);
});

// Comando para criar o painel de tickets com opções
client.on("messageCreate", async (message) => {
    if (!message.content.startsWith("!ticket")) return;
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;

    const embed = new EmbedBuilder()
        .setColor("#5e17eb")
        .setTitle("📩 Suporte - "Abrir Ticket")
        .setDescription("Ticket Suporte")
Por favor, preencha suas informações corretamente e descreva sua dúvida ou problema da forma mais clara possível.
Após abrir o ticket, aguarde a nossa equipe entrar em contato para dar continuidade ao atendimento.
Respondemos o mais rápido possível!")
        .setFooter({ text: "Painel de Tickets" });

    const selectMenu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId("tipoTicket")
            .setPlaceholder("Selecione uma opção")
            .addOptions([
                {
                    label: "🚨Suporte",
                    description: "Abrir ticket de suporte",
                    value: "suporte"
                },
                {
                    label: "📥Indicação",
                    description: "Abrir ticket de reclamação",
                    value: "indicação"
                },
                {
                    label: "❓Dúvida",
                    description: "Abrir ticket de dúvida",
                    value: "duvida"
                }
            ])
    );

    await message.channel.send({ embeds: [embed], components: [selectMenu] });
});

// Interação com o select menu
client.on("interactionCreate", async (interaction) => {
    if (!interaction.isStringSelectMenu()) return;

    if (interaction.customId === "tipoTicket") {
        const tipo = interaction.values[0];

        // Verifica se já existe ticket
        const existingChannel = interaction.guild.channels.cache.find(
            c => c.name === `ticket-${interaction.user.id}`
        );
        if (existingChannel) {
            return interaction.reply({ content: "Você já tem um ticket aberto!", ephemeral: true });
        }

        // Cria canal
        const canal = await interaction.guild.channels.create({
            name: `ticket-${interaction.user.id}`,
            type: 0, // texto
            permissionOverwrites: [
                {
                    id: interaction.guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel]
                },
                {
                    id: interaction.user.id,
                    allow: [
                        PermissionsBitField.Flags.ViewChannel,
                        PermissionsBitField.Flags.SendMessages,
                        PermissionsBitField.Flags.ReadMessageHistory
                    ]
                },
                ...STAFF_ROLES.map(roleId => ({
                    id: roleId,
                    allow: [
                        PermissionsBitField.Flags.ViewChannel,
                        PermissionsBitField.Flags.SendMessages,
                        PermissionsBitField.Flags.ReadMessageHistory
                    ]
                }))
            ]
        });

        const embed = new EmbedBuilder()
            .setColor("#5e17eb")
            .setTitle(`🎫 Ticket de ${interaction.user.username}`)
            .setDescription(`Tipo de ticket: **${tipo.charAt(0).toUpperCase() + tipo.slice(1)}**\nNossa equipe irá te atender em breve.`)
            .setFooter({ text: "Feche o ticket quando finalizar" });

        await canal.send({ content: `<@${interaction.user.id}>`, embeds: [embed] });
        await interaction.reply({ content: `Ticket criado em ${canal}`, ephemeral: true });
    }
});

client.login(process.env.TOKEN);
