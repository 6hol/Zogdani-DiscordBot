const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const prefix = "!";
const warnings = new Map();
const spamMap = new Map();

client.once("ready", () => {
  console.log(`${client.user.tag} is online!`);
});

// Anti Spam
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const userData = spamMap.get(message.author.id) || {
    count: 0,
    lastMessage: Date.now(),
  };

  userData.count++;

  if (Date.now() - userData.lastMessage > 5000) {
    userData.count = 1;
  }

  userData.lastMessage = Date.now();

  spamMap.set(message.author.id, userData);

  if (userData.count >= 6) {
    await message.delete().catch(() => {});
    return message.channel.send(`${message.author} Stop spamming.`);
  }

  // Anti Links
  if (
    message.content.includes("http://") ||
    message.content.includes("https://")
  ) {
    if (
      !message.member.permissions.has(
        PermissionsBitField.Flags.ManageMessages
      )
    ) {
      await message.delete().catch(() => {});
      return message.channel.send(`${message.author} Links are not allowed.`);
    }
  }
  // Commands
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  // Help
  if (command === "help") {
    return message.reply(`
Commands:

Moderation:
!ban
!kick
!mute
!unmute
!warn
!warnings
!clear

General:
!ping
!avatar
!server
!userinfo
    `);
  }

  // Ping
  if (command === "ping") {
    return message.reply("Pong 🏓");
  }

  // Avatar
  if (command === "avatar") {
    return message.reply(message.author.displayAvatarURL());
  }
// Server Info
  if (command === "server") {
    return message.reply(`
Server Name: ${message.guild.name}
Members: ${message.guild.memberCount}
    `);
  }

  // User Info
  if (command === "userinfo") {
    const member = message.mentions.members.first() || message.member;

    return message.reply(`
Username: ${member.user.tag}
ID: ${member.user.id}
Joined: ${member.joinedAt}
    `);
  }

  // Clear
  if (command === "clear") {
    if (
      !message.member.permissions.has(
        PermissionsBitField.Flags.ManageMessages
      )
    ) {
      return message.reply("You don't have permission.");
    }

    const amount = parseInt(args[0]);

    if (!amount) return message.reply("Enter amount.");

    await message.channel.bulkDelete(amount, true);

    message.channel.send(`Deleted ${amount} messages.`)
      .then(msg => setTimeout(() => msg.delete(), 3000));
  }

  // Ban
  if (command === "ban") {
    if (
      !message.member.permissions.has(
        PermissionsBitField.Flags.BanMembers
      )
    ) {
      return message.reply("You don't have permission.");
    }

    const member = message.mentions.members.first();

    if (!member) return message.reply("Mention a user.");

    await member.ban().catch(() => {
      return message.reply("Cannot ban this user.");
    });

    message.channel.send(`${member.user.tag} has been banned.`);
  }

  // Kick
  if (command === "kick") {
    if (
      !message.member.permissions.has(
        PermissionsBitField.Flags.KickMembers
      )
    ) {
      return message.reply("You don't have permission.");
    }

    const member = message.mentions.members.first();

    if (!member) return message.reply("Mention a user.");

    await member.kick().catch(() => {
      return message.reply("Cannot kick this user.");
    });

    message.channel.send(`${member.user.tag} has been kicked.`);
  }

  // Mute
  if (command === "mute") {
    if (
      !message.member.permissions.has(
        PermissionsBitField.Flags.ModerateMembers
      )
    ) {
      return message.reply("You don't have permission.");
    }

    const member = message.mentions.members.first();

    if (!member) return message.reply("Mention a user.");

    await member.timeout(10 * 60 * 1000);

    message.channel.send(
      `${member.user.tag} has been muted for 10 minutes.`
    );
  }

  // Unmute
  if (command === "unmute") {
    if (
      !message.member.permissions.has(
        PermissionsBitField.Flags.ModerateMembers
      )
    ) {
      return message.reply("You don't have permission.");
    }

    const member = message.mentions.members.first();

    if (!member) return message.reply("Mention a user.");

    await member.timeout(null);

    message.channel.send(`${member.user.tag} has been unmuted.`);
  }

  // Warn
  if (command === "warn") {
    if (
      !message.member.permissions.has(
        PermissionsBitField.Flags.ModerateMembers
      )
    ) {
      return message.reply("You don't have permission.");
    }

    const member = message.mentions.members.first();

    if (!member) return message.reply("Mention a user.");

    const reason = args.slice(1).join(" ") || "No reason";

    if (!warnings.has(member.id)) {
      warnings.set(member.id, []);
    }

    warnings.get(member.id).push(reason);

    message.channel.send(`
${member.user.tag} has been warned.
Reason: ${reason}
Total Warnings: ${warnings.get(member.id).length}
    `);
  }

  // Warnings
  if (command === "warnings") {
    const member = message.mentions.members.first();

    if (!member) return message.reply("Mention a user.");

    const userWarnings = warnings.get(member.id) || [];

    message.channel.send(`
Warnings for ${member.user.tag}:

${userWarnings.join("\n") || "No warnings"}
    `);
  }
});

client.login("PUT_YOUR_BOT_TOKEN_HERE");