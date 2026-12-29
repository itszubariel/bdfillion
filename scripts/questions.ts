import type { Kind, Scene } from "../lib/types.ts";

export interface FunctionInfo {
  name: string;
  tag: string;
  description: string;
  args: { name: string; type: string }[];
  maxArgs: number;
  bare: boolean;
  premium: boolean;
}

type Test = (fn: FunctionInfo) => boolean;

export interface QuestionSource {
  id: string;
  topic: string;
  kind: Kind;
  prompt: string;
  scene?: Scene;
  names: string[];
  tests: Test[];
  except: string[];
}

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);
const called =
  (pattern: RegExp): Test =>
  (fn) =>
    pattern.test(fn.name);
const described =
  (pattern: RegExp): Test =>
  (fn) =>
    pattern.test(fn.description);
const arg =
  (pattern: RegExp): Test =>
  (fn) =>
    fn.args.some(({ name }) => pattern.test(name));
const argType =
  (pattern: RegExp): Test =>
  (fn) =>
    fn.args.some(({ type }) => pattern.test(type));

interface Answers {
  names?: string;
  tests?: Test[];
  except?: string;
}

const make = (
  kind: Kind,
  topic: string,
  id: string,
  prompt: string,
  { names = "", tests = [], except = "" }: Answers,
  scene?: Scene,
): QuestionSource => ({
  id,
  topic,
  kind,
  prompt,
  scene,
  names: words(names),
  tests,
  except: words(except),
});

const chat = (
  topic: string,
  id: string,
  from: string,
  text: string,
  prompt: string,
  answers: Answers,
) => make("chat", topic, id, prompt, answers, { from, text });
const code = (
  topic: string,
  id: string,
  text: string,
  prompt: string,
  answers: Answers,
) => make("code", topic, id, prompt, answers, { text });
const wiki = (topic: string, id: string, prompt: string, answers: Answers) =>
  make("wiki", topic, id, prompt, answers);
const name = (id: string, prompt: string, answers: Answers) =>
  make("name", id, id, prompt, answers);

const voiceActions = `voiceKickAll voiceMuteAll voiceDeafenAll voiceMoveAll voicePullAll voiceUnmuteAll voiceUndeafenAll
  moveMember disconnectMember serverMute serverDeafen inviteToSpeak`;
const punishments = `ban banID bulkBan kick kickMention mute timeout prune serverMute serverDeafen disconnectMember
  voiceKickAll voiceMuteAll voiceDeafenAll`;
const forgiveness =
  "unban unbanAll unbanID bulkUnban unmute untimeout voiceUnmuteAll voiceUndeafenAll serverMute serverDeafen";
const flow =
  "if else elseif endif and or stop try catch endtry error async endasync await awaitFunc awaitReactions onlyIf eval checkCondition enabled";
const yesNo = `hasRole hasAnyRole hasAllRoles hasEntitlement hasInviteLink checkCondition checkContains checkChannelPerms
  checkUserPerms checkUserChannelPerms startsWith endsWith and or userReacted aiDecide aiDecideWithCtx`;
const canvasShapes = `canvasArc canvasAvatar canvasChart canvasCircle canvasEmoji canvasGradient canvasImage canvasLine
  canvasPolygon canvasProgressBar canvasQR canvasRect canvasText canvasTextGradient canvasTextStroke canvasWrapText`;

export const questions: QuestionSource[] = [
  chat(
    "punish",
    "raid",
    "mochi",
    "we are getting raided HELP",
    "Name a function that kicks people out or shuts them up",
    { names: punishments },
  ),
  chat(
    "punish",
    "wrong-person",
    "toaster",
    "uh. i banned the wrong person",
    "Name a function that takes a punishment back",
    { names: forgiveness },
  ),
  chat(
    "punish",
    "many-people",
    "nova",
    "there are 40 of them, do them all at once",
    "Name a function that acts on lots of members at once",
    {
      names:
        "bulkBan bulkUnban unbanAll prune voiceKickAll voiceMuteAll voiceDeafenAll voiceMoveAll voicePullAll voiceUnmuteAll voiceUndeafenAll mute unmute timeout untimeout takeRole giveRole",
    },
  ),
  chat(
    "random",
    "giveaway",
    "kiwi",
    "giveaway time!! who wins?",
    "Name a function that comes up with something random",
    { names: "listShuffle uuid", tests: [called(/^random/)] },
  ),
  chat(
    "voice",
    "loud-voice",
    "pixel",
    "why is everyone screaming in vc",
    "Name a function that does something to people in voice",
    { names: voiceActions },
  ),
  chat(
    "voice",
    "voice-info",
    "mochi",
    "is anyone in vc rn?",
    "Name a function that tells you something about voice or a stage",
    {
      names:
        "voiceChannelID voiceMembers voiceUserCount voiceUserLimit afkChannelID afkTimeout stageTopic channelData channelType",
    },
  ),
  chat(
    "delete",
    "clean-chat",
    "biscuit",
    "who posted the shrek script. all of it",
    "Name a function that deletes messages",
    {
      names:
        "clear deleteMessage deleteMessages deletecommand deleteIn removeContains webhookDeleteMessage deleteFollowUp",
    },
  ),
  chat(
    "links",
    "links",
    "toaster",
    "free nitro!! click here!!",
    "Name a function that finds, checks or hides links",
    {
      names:
        "countURLs extractURLs hasInviteLink isValidURL removeLinks ignoreLinks suppressEmbeds",
    },
  ),
  chat(
    "automod",
    "automod",
    "nova",
    "can the server just moderate itself",
    "Name a function for AutoMod rules",
    { tests: [called(/automod/i)] },
  ),
  chat(
    "variables",
    "economy",
    "kiwi",
    "!work\nyou earned 50 coins",
    "Name a function that saves, reads or resets a variable",
    {
      names:
        "var listVar varExists varExistError variablesCount userLeaderboard serverLeaderboard globalUserLeaderboard getLeaderboardPosition getLeaderboardValue",
      tests: [called(/^(get|set|reset)(User|Server|Channel)?Var$/)],
    },
  ),
  chat(
    "limits",
    "cooldown",
    "pixel",
    "!work !work !work !work",
    "Name a function that limits who, where or how often a command runs",
    {
      names:
        "cooldown globalCooldown serverCooldown argsCheck ignoreChannels enabled",
      tests: [called(/^(only|blackList)/)],
    },
  ),
  chat(
    "now",
    "what-day",
    "biscuit",
    "what day even is it",
    "Name a function that tells you today’s date or the time now",
    {
      names:
        "day month year hour minute second date weekday calendarWeek getTimestamp time",
    },
  ),
  chat(
    "user",
    "who-is-this",
    "mochi",
    "who is this guy",
    "Name a function that tells you something about a user",
    {
      names: `authorID authorAvatar memberData creationDate getCreationDateTimestamp highestRole lowestRole hasRole hasAnyRole hasAllRoles voiceChannelID inviteCount hasEntitlement getBanReason isMentioned findUser dmChannelID channelPerms checkUserPerms checkUserChannelPerms nickname displayName discriminator getUserStatus getCustomStatus hypesquad isBot isBooster isAdmin isBanned isTimedOut isUserDMEnabled getUserVar getCooldown getLeaderboardPosition`,
      tests: [called(/^user/)],
      except: "userLeaderboard",
    },
  ),
  chat(
    "server",
    "new-here",
    "nova",
    "hi im new, what is this server",
    "Name a function that tells you something about a server",
    {
      names: `guildBanner guildID guildExists findGuild boostCount boostLevel boosterRoleID membersCount botCount banCount roleCount channelCount categoryCount emoteCount afkChannelID afkTimeout rulesChannelID systemChannelID welcomeScreen onboarding integrations listBans listBoosters listBots listTimedOut roleNames channelNames auditLog autoModRules getServerInvite soundboardSounds pruneCount creationDate getCreationDateTimestamp getServerVar shardID isBooster`,
      tests: [called(/^server/)],
      except:
        "serverCooldown serverLeaderboard serverMute serverDeafen serverCount",
    },
  ),
  chat(
    "roles",
    "give-role",
    "kiwi",
    "can i have a role pls pls pls",
    "Name a function that changes a role, or who has it",
    {
      names:
        "giveRole takeRole roleGrant setUserRoles createRole deleteRole modifyRole modifyRolePerms colorRole roleGradient roleIcon setRolePosition",
    },
  ),
  chat(
    "roles",
    "role-info",
    "toaster",
    "what does the big cheese role do",
    "Name a function that tells you something about roles",
    {
      names:
        "roleCount roleData roleExists roleID roleInfo roleMembersList roleName roleNames rolePerms rolePosition getRoleColor isHoisted isMentionable highestRole lowestRole highestRoleWithPerms lowestRoleWithPerms findRole boosterRoleID hasRole hasAnyRole hasAllRoles userRoles mentionedRoles creationDate getCreationDateTimestamp",
    },
  ),
  chat(
    "channels",
    "channel-makeover",
    "pixel",
    "90 channels and we only use one",
    "Name a function that creates, changes or deletes a channel",
    {
      names:
        "createChannel cloneChannel deleteChannels deleteChannelsByName modifyChannel modifyChannelPerms editChannelPerms deleteChannelPerms modifyForum modifyVoiceChannel slowmode setVoiceStatus newTicket closeTicket startThread editThread startForumPost addForumTag deleteForumTag",
    },
  ),
  chat(
    "channels",
    "channel-info",
    "mochi",
    "which channel is this",
    "Name a function that tells you something about a channel",
    {
      names:
        "findChannel serverChannelExists categoryChannels categoryID getSlowmode isNSFW isTicket lastMessageID lastPinTimestamp pinnedMessages parentID voiceUserLimit voiceUserCount voiceMembers stageTopic forumTags activeThreads archivedThreads dmChannelID threadMembers threadMessageCount threadUserCount checkChannelPerms creationDate getCreationDateTimestamp getMessages getChannelVar",
      tests: [called(/^channel/)],
      except: "channelSendMessage channelCount channelNames",
    },
  ),
  chat(
    "polls",
    "pizza",
    "biscuit",
    "pineapple on pizza. vote now",
    "Name a function for polls or reactions",
    {
      names:
        "newPoll addPollAnswer endPoll pollResult pollVoters addReactions addCmdReactions addMessageReactions clearReactions removeUserReaction getReactions reactionCount userReacted usedEmoji awaitReactions",
    },
  ),
  chat(
    "events",
    "movie-night",
    "nova",
    "movie night on saturday??",
    "Name a function for scheduled events or stages",
    {
      names:
        "createEvent deleteEvent modifyEvent eventData eventUsers serverEvents startStage endStage stageTopic inviteToSpeak",
    },
  ),
  chat(
    "emoji",
    "cursed-emoji",
    "kiwi",
    "we need more cursed emojis",
    "Name a function for emojis, stickers or sounds",
    { names: "emoteCount", tests: [called(/emoji|sticker|soundboard/i)] },
  ),
  chat(
    "invites",
    "invites",
    "toaster",
    "how do i invite my mom",
    "Name a function about invites",
    { tests: [called(/invite/i)] },
  ),
  chat(
    "threads",
    "thread-please",
    "pixel",
    "this deserves its own thread",
    "Name a function for threads or forums",
    { tests: [called(/thread|forum/i)], names: "setPostTags" },
  ),
  chat(
    "mentions",
    "pinged",
    "mochi",
    "who pinged me at 3am",
    "Name a function about pings or mentions",
    { tests: [called(/mention/i)], names: "silent nomention" },
  ),
  chat(
    "ai",
    "smart-bot",
    "biscuit",
    "my bot should be smarter than me",
    "Name an AI function",
    { tests: [called(/^ai[A-Z]?/)] },
  ),
  chat(
    "premium",
    "take-my-money",
    "nova",
    "shut up and take my money",
    "Name a function about purchases, premium or hosting time",
    {
      names:
        "skus userEntitlements hasEntitlement consumeEntitlement premiumExpireTime hostingExpireTime",
    },
  ),
  chat(
    "images",
    "pictures",
    "kiwi",
    "nice profile picture lol",
    "Name a function that gets, saves or shows a picture",
    {
      tests: [called(/image|avatar|banner(?!color)|icon|thumbnail|gallery/i)],
      names: "canvasAttach canvasQR canvasCreate webhookAvatarURL",
    },
  ),
  chat(
    "bot",
    "bot-dead",
    "toaster",
    "is the bot dead",
    "Name a function that tells you something about your bot",
    {
      names:
        "ping uptime botData botID botNode botOwnerID botCommands commandsCount slashCommandsCount listSlashCommands serverCount serverNames allMembersCount shardID nodeVersion executionTime hostingExpireTime premiumExpireTime scriptLanguage getBotInvite logQuota aiQuota variablesCount listVar skus customImageCount botCount",
    },
  ),
  chat(
    "send",
    "announcement",
    "pixel",
    "did you see the announcement? no? exactly",
    "Name a function that sends a message somewhere",
    {
      names:
        "sendMessage channelSendMessage dm useChannel reply replyIn sendEmbedMessage followUp webhookSend webhookContent forwardMessage sendComponents sendWebhookComponents sendNotification publishMessage startForumPost repeatMessage newPoll",
    },
  ),
  chat(
    "edit",
    "typo",
    "mochi",
    "i spelled “server” wrong. again",
    "Name a function that edits a message or its buttons",
    {
      names:
        "editMessage editIn editEmbedIn editButton editButtonCV2 editComponents editFollowUp editSelectMenu editSelectMenuOption webhookEditMessage removeButtons removeComponent removeAllComponents disableComponents suppressEmbeds",
    },
  ),
  chat(
    "errors",
    "error-line-12",
    "biscuit",
    "it says error on line 12. there are 9 lines",
    "Name a function that catches, shows or hides errors",
    {
      names: "try catch endtry error varExistError",
      tests: [called(/error/i)],
    },
  ),
  chat(
    "perms",
    "who-gave-admin",
    "nova",
    "who gave him admin",
    "Name a function about permissions",
    { tests: [called(/perms|permission|admin/i)] },
  ),
  chat(
    "count",
    "how-many",
    "kiwi",
    "how many of us are there",
    "Name a function that counts something",
    {
      tests: [called(/count$/i), described(/^(counts|count) /i)],
      names: "countURLs getTextSplitLength",
    },
  ),
  chat(
    "message",
    "deleted-that",
    "toaster",
    "what did they say before they edited it",
    "Name a function that tells you something about a message",
    {
      names:
        "authorOfMessage getMessage getEmbedData getAttachments attachmentCount attachmentData isMessageEdited messageEditedTimestamp messageID lastMessageID repliedMessageID reactionCount getReactions userReacted emojisFromMessage creationDate getCreationDateTimestamp message noMentionMessage argCount isMentioned pollResult pollVoters mentioned mentionedRoles mentionedChannels",
    },
  ),
  chat(
    "people-lists",
    "who-is-coming",
    "pixel",
    "ok who is actually coming",
    "Name a function that gives you a list of people",
    {
      names:
        "roleMembersList listBans listBoosters listBots listTimedOut threadMembers voiceMembers eventUsers pollVoters getReactions searchMembers getUserSelectUserIDs getMentionableSelectUserIDs userLeaderboard globalUserLeaderboard mentioned",
    },
  ),
  chat(
    "search",
    "somewhere-here",
    "mochi",
    "i know it’s here somewhere",
    "Name a function that searches for something",
    {
      names:
        "searchMembers searchMessages indexOf jsonArrayIndex jsonArrayFilter getTextSplitIndex channelIDFromName userID roleID channelID guildID categoryID extractURLs checkContains emojisFromMessage",
      tests: [called(/^find|^jsonArrayFind/)],
    },
  ),
  chat(
    "server-setup",
    "server-makeover",
    "nova",
    "new year new server",
    "Name a function that adds or changes something for the whole server",
    {
      names:
        "modifyServer modifyOnboarding modifyWelcomeScreen pauseInvites pauseDMs createChannel cloneChannel createRole createEvent createInvite createAutoModRule modifyAutoModRule addEmoji addSticker addSoundboardSound modifyRole modifyEmoji modifySticker modifyChannel modifyEvent colorRole",
    },
  ),
  chat(
    "numbers",
    "big-number",
    "kiwi",
    "you have 10000000000 coins",
    "Name a function that makes a number nicer to read",
    {
      names:
        "abbreviateNumber numberSeparator romanNumeral toOrdinal formatExponential round truncate floor ceil formatDuration padStart progressBar convertBase",
    },
  ),
  chat(
    "bot-look",
    "bot-makeover",
    "toaster",
    "our bot needs a glow up",
    "Name a function that changes a name, an avatar or a status",
    {
      names:
        "changeUsername changeUsernameWithID modifyBotMember setBotStatus webhookUsername webhookAvatarURL webhookModify setVoiceStatus modifyServer modifyRole roleIcon modifyChannel modifyEmoji modifySticker editThread modifyEvent modifyVoiceChannel modifyAutoModRule",
    },
  ),
  chat(
    "buttons",
    "big-red-button",
    "biscuit",
    "there is a button. do i press it",
    "Name a function for buttons or menus",
    {
      tests: [called(/button|menu|select|component/i)],
      names: "addActionRow customID interactionData responseMode",
    },
  ),
  chat(
    "files",
    "homework",
    "pixel",
    "homework_final_FINAL2.png",
    "Name a function for files, uploads or attachments",
    {
      names:
        "addAttachment addFile addFileUpload addImageUpload attachmentCount attachmentData getAttachments saveUploadedImage canvasAttach addAppEmoji addSoundboardSound addSticker",
    },
  ),
  chat(
    "durations",
    "be-right-back",
    "mochi",
    "brb 5 min (it was not 5 min)",
    "Name a function that takes a duration",
    { tests: [argType(/Duration/)] },
  ),

  code(
    "truth",
    "if-true",
    "$if[____==true]\n  $title[Yep]\n$endif",
    "Fill the gap with a function that answers true or false",
    { names: yesNo, tests: [called(/^is[A-Z]|Exists$/)] },
  ),
  code(
    "embed",
    "embed",
    "$title[My shop]\n$color[#5865F2]\n____",
    "Fill the gap with something else for the embed",
    {
      names:
        "description footer footerIcon author authorIcon authorURL image thumbnail addField addTimestamp embeddedURL color title",
    },
  ),
  code(
    "maths",
    "maths",
    "$title[The answer is ____]",
    "Fill the gap with a function that does maths",
    {
      names:
        "abs average calculate ceil clamp cosine divide factorial floor gcd lcm listSum jsonArraySum logarithm mathConstant max median min modulo multi percentage pow round sign sine sqrt sub sum tangent bitwise convertBase truncate",
    },
  ),
  code(
    "text",
    "messy-text",
    "$description[____[  heLLo tHERe  ]]",
    "Fill the gap with a function that changes text",
    {
      names:
        "toLowercase toUppercase toTitleCase replaceText cropText trimContent trimSpace reverseText repeatMessage sliceText padStart padEnd removeLinks unescape base64 hash url",
    },
  ),
  code(
    "text",
    "text-check",
    "$var[msg;hello https://example.com 42]\n____[$var[msg]]",
    "Fill the gap with a function that checks, counts or finds something in text",
    {
      names:
        "startsWith endsWith checkContains isNumber isInteger isBoolean isPrime isUUID isValidHex isValidURL hasInviteLink charCount wordCount linesCount byteCount countURLs indexOf findNumbers extractURLs emojisFromMessage checkCondition",
    },
  ),
  code(
    "split",
    "text-split",
    "$textSplit[red-green-blue;-]\n____",
    "Fill the gap with a function that works with split text",
    {
      names:
        "splitText textSplit joinSplitText editSplitText removeSplitTextElement getTextSplitIndex getTextSplitLength",
    },
  ),
  code(
    "cv2",
    "components-v2",
    "$addContainer[box;#673AB7]\n____",
    "Fill the gap with a function for Components V2",
    {
      names:
        "addButtonCV2 addActionRow addChannelSelect addContainer addMediaGallery addMediaGalleryItem addMentionableSelect addRoleSelect addSection addSeparator addStringSelect addStringSelectOption addTextDisplay addThumbnail addUserSelect addCollapsible addCollapsibleItem addFile addOverflowMenu addOverflowMenuItem addSelectDefaultValue containerSuppressErrors editButtonCV2 editComponents sendComponents sendWebhookComponents removeAllComponents disableComponents",
    },
  ),
  code(
    "modal",
    "modal",
    "$newModal[form;Join our team]\n____",
    "Fill the gap with something people can fill in",
    {
      names:
        "addTextInput addCheckbox addCheckboxGroup addCheckboxGroupOption addColorPicker addFileUpload addImageUpload addLabel addRadioGroup addRadioGroupOption addStringSelect addStringSelectOption addUserSelect addRoleSelect addChannelSelect addMentionableSelect",
    },
  ),
  code(
    "json",
    "json-write",
    '$jsonParse[{"coins": 5}]\n____',
    "Fill the gap with a function that changes the JSON",
    {
      names: "jsonSet jsonSetJSON jsonSetString jsonUnset jsonClear jsonParse",
      tests: [
        called(
          /^jsonArray(Append|Pop|Remove|Reverse|Shift|Sort|Unshift|Update|Upsert)/,
        ),
      ],
    },
  ),
  code(
    "json",
    "json-read",
    '$jsonParse[{"pets": ["cat", "dog"]}]\n$title[____]',
    "Fill the gap with a function that reads something from the JSON",
    {
      names:
        "json jsonArray jsonExists jsonKeys jsonArrayCount jsonArrayFind jsonArrayFindIndex jsonArrayIndex jsonArrayFilter jsonArraySum jsonJoinArray jsonPretty jsonStringify",
    },
  ),
  code(
    "http",
    "http",
    "$httpAddHeader[Accept;*/*]\n____",
    "Fill the gap with a function for web requests",
    { tests: [called(/^http/)] },
  ),
  code(
    "canvas",
    "canvas-draw",
    "$canvasCreate[card;800;300]\n____",
    "Fill the gap with a function that draws on the canvas",
    { names: canvasShapes },
  ),
  code(
    "flow",
    "flow",
    "$if[$message==hi]\n  $title[Hello]\n____",
    "Fill the gap with a function that controls what code runs",
    { names: flow },
  ),
  code(
    "variables",
    "coins",
    "$setUserVar[coins;100]\n____",
    "Fill the gap with another function that works with variables",
    {
      names:
        "var listVar varExists varExistError variablesCount userLeaderboard serverLeaderboard globalUserLeaderboard getLeaderboardPosition getLeaderboardValue",
      tests: [called(/^(get|set|reset)(User|Server|Channel)?Var$/)],
    },
  ),
  code(
    "limits",
    "only-staff",
    "____\n$title[Staff meeting at 5]",
    "Fill the gap with a function that keeps the wrong people out",
    {
      names:
        "blackListIDs blackListRoles blackListRolesIDs blackListUsers onlyAdmin onlyForIDs onlyForRoleIDs onlyForRoles onlyForUsers onlyPerms onlyIf stop",
    },
  ),
  code(
    "webhook",
    "webhook",
    "$webhookSend[$getVar[hook];Hi!]\n____",
    "Fill the gap with another webhook function",
    { tests: [called(/webhook/i)] },
  ),
  code(
    "picked",
    "what-they-picked",
    "$title[You picked ____]",
    "Fill the gap with a function that reads what someone picked or typed",
    {
      names:
        "input inputValues customID interactionData message noMentionMessage usedEmoji autoCompleteOptionValue autoCompleteOptionName mentioned mentionedChannels mentionedRoles",
      tests: [called(/^get.*Select/)],
    },
  ),
  code(
    "timestamps",
    "when-was-it",
    "$footer[Since ____]",
    "Fill the gap with a function that tells you when something happened",
    {
      names:
        "creationDate getCreationDateTimestamp userJoined userJoinedDiscord messageEditedTimestamp lastPinTimestamp relativeTime uptime parseDate memberData eventData date getTimestamp",
    },
  ),
  code(
    "reply",
    "quiet-reply",
    "____\n$title[Shh]",
    "Fill the gap with a function that changes how the reply is sent",
    {
      names:
        "tts silent ephemeral nomention reply replyIn deleteIn editIn editEmbedIn useChannel dm allowUserMentions allowRoleMentions allowMention botTyping disableInnerSpaceRemoval responseMode defer suppressErrors addReactions",
    },
  ),
  code(
    "names",
    "say-my-name",
    "$title[Hello, ____!]",
    "Fill the gap with a function that gives back a name",
    {
      tests: [called(/names?$/i)],
      names: "nickname randomUser commandTrigger",
      except:
        "webhookUsername changeUsername deleteChannelsByName channelIDFromName",
    },
  ),
  code(
    "links",
    "link-button",
    "$addButton[no;____;Open;link]",
    "Fill the gap with a function that gives back a link",
    {
      names:
        "authorAvatar userAvatar userBanner serverIcon guildBanner userServerAvatar getBotInvite getServerInvite createInvite getAttachments customImageURL extractURLs webhookCreate url",
    },
  ),
  code(
    "ids",
    "arg-user",
    "____[$authorID]",
    "Fill the gap with a function that takes a user ID",
    { tests: [arg(/user ?id/i)] },
  ),
  code(
    "ids",
    "arg-role",
    "____[$roleID[Member]]",
    "Fill the gap with a function that takes a role ID",
    { tests: [arg(/role ?id/i)] },
  ),
  code(
    "ids",
    "arg-channel",
    "____[$channelID]",
    "Fill the gap with a function that takes a channel ID",
    { tests: [arg(/^(new )?channel ?id/i)] },
  ),
  code(
    "ids",
    "arg-message",
    "____[$messageID]",
    "Fill the gap with a function that takes a message ID",
    { tests: [arg(/^message ?id/i)] },
  ),
  code(
    "ids",
    "arg-server",
    "____[$guildID]",
    "Fill the gap with a function that takes a server ID",
    { tests: [arg(/^(guild|server) ?id/i)] },
  ),
  code(
    "color",
    "arg-color",
    "____[#673AB7]",
    "Fill the gap with a function that takes a color",
    { tests: [argType(/Color/)] },
  ),
  code(
    "emoji",
    "arg-emoji",
    "____[🎉]",
    "Fill the gap with a function that takes an emoji",
    { tests: [argType(/Emoji/)] },
  ),
  code(
    "links",
    "arg-url",
    "____[https://example.com]",
    "Fill the gap with a function that takes a URL",
    { tests: [argType(/URL/)] },
  ),
  code(
    "perms",
    "arg-permission",
    "____[managemessages]",
    "Fill the gap with a function that takes a permission",
    { tests: [argType(/Permission/)] },
  ),
  code(
    "errors",
    "arg-error",
    "____[...;Nice try!]",
    "Fill the gap with a function that takes an error message",
    { tests: [arg(/error message/i)] },
  ),
  code(
    "lists",
    "arg-separator",
    "____[...;, ]",
    "Fill the gap with a function that takes a separator",
    { tests: [arg(/separator/i)] },
  ),

  wiki("bds2", "bdscript-2", "Name a function that only works in BDScript 2", {
    tests: [described(/BDScript 2/)],
  }),
  wiki(
    "premium-only",
    "premium-only",
    "Name a function that only premium bots can use",
    { tests: [(fn) => fn.premium] },
  ),
  wiki(
    "manage",
    "needs-manage",
    "Name a function that needs a “Manage” permission",
    { tests: [described(/requires the manage/i)] },
  ),
  wiki(
    "bare",
    "no-brackets",
    "Name a function that works without any brackets",
    { tests: [(fn) => fn.bare] },
  ),
  wiki(
    "many-args",
    "many-arguments",
    "Name a function that can take seven or more arguments",
    { tests: [(fn) => fn.maxArgs >= 7] },
  ),
  wiki(
    "bool-arg",
    "yes-no-argument",
    "Name a function with a yes or no argument",
    { tests: [argType(/Bool/)] },
  ),
  wiki("index-arg", "index-argument", "Name a function that takes an index", {
    tests: [arg(/^(\w+ )?index$/i)],
  }),
  wiki(
    "delete",
    "gone-forever",
    "Name a function that deletes or removes something",
    {
      tests: [called(/^(delete|remove|clear|reset)/)],
      names:
        "takeRole jsonUnset jsonClear jsonArrayPop jsonArrayShift jsonArrayRemove webhookDelete webhookDeleteMessage listUnique trimSpace trimContent unpinMessage unregisterGuildCommands httpRemoveHeader threadRemoveMember suppressEmbeds closeTicket",
    },
  ),
  wiki(
    "server-setup",
    "brand-new",
    "Name a function that creates something new in a server",
    {
      names:
        "createChannel createRole createEvent createInvite createAutoModRule cloneChannel addEmoji addSticker addSoundboardSound addForumTag newTicket startThread startForumPost startStage webhookCreate",
    },
  ),
  wiki(
    "order",
    "new-order",
    "Name a function that puts things in a different order",
    {
      names:
        "sort jsonArraySort jsonArrayReverse listShuffle reverseText setRolePosition",
    },
  ),
  wiki(
    "interactions",
    "interactions",
    "Name a function for slash commands or interactions",
    {
      names:
        "defer ephemeral followUp editFollowUp deleteFollowUp interactionData customID responseMode registerGuildCommands unregisterGuildCommands autoCompleteOptionName autoCompleteOptionValue appendOptionSuggestion newModal input inputValues message",
      tests: [called(/slash/i)],
    },
  ),
  wiki(
    "time",
    "dates-and-times",
    "Name a function about dates, times or durations",
    {
      names:
        "day month year hour minute second weekday calendarWeek uptime userJoined userJoinedDiscord creationDate cooldown globalCooldown serverCooldown getCooldown changeCooldownTime formatDuration parseDuration timeout untimeout isTimedOut slowmode getSlowmode replyIn editIn deleteIn editEmbedIn listTimedOut",
      tests: [called(/time|date/i)],
      except: "modifyEvent jsonArrayUpdate jsonArrayUpdateJSON",
    },
  ),
  wiki(
    "id-return",
    "gives-id",
    "Name a function that gives back an ID or a list of IDs",
    {
      tests: [
        called(/IDs?$/),
        described(/^returns?( the)? ([a-z’' ]*)?IDs?\b/i),
      ],
      names:
        "findUser findRole findChannel findGuild highestRole lowestRole authorOfMessage serverOwner mentioned mentionedRoles mentionedChannels",
      except:
        "banID unbanID blackListIDs blackListRolesIDs onlyForIDs onlyForRoleIDs changeUsernameWithID isUUID userAvatar userServerAvatar serverIcon getEmbedData getMessage",
    },
  ),
  wiki("lists", "lists", "Name a function that works with lists or arrays", {
    tests: [called(/^list(?!Var$|Slash)/), called(/^jsonArray/)],
    names:
      "jsonJoinArray sort randomText randomWeighted textSplit joinSplitText splitText roleMembersList",
  }),
  wiki("canvas", "canvas-any", "Name a function for canvas drawings", {
    tests: [called(/^canvas/)],
  }),
  wiki(
    "pins",
    "publish-and-pin",
    "Name a function that does something with a message that already exists",
    {
      names:
        "pinMessage unpinMessage publishMessage forwardMessage editMessage deleteMessage deleteMessages reply addMessageReactions clearReactions removeUserReaction suppressEmbeds getMessage startThread webhookEditMessage webhookDeleteMessage editButton editSelectMenu editSelectMenuOption endPoll removeButtons removeComponent removeAllComponents disableComponents editButtonCV2 editComponents deletecommand",
    },
  ),
  wiki(
    "safety",
    "encoding",
    "Name a function that encodes, converts or scrambles something",
    {
      names:
        "base64 hash url unescape convertBase reverseText listShuffle romanNumeral parseDate parseDuration parsePermissions formatDuration formatExponential jsonParse jsonStringify toLowercase toUppercase toTitleCase abbreviateNumber toOrdinal",
    },
  ),
  wiki(
    "wait",
    "waits",
    "Name a function that makes something wait or happen later",
    {
      names:
        "replyIn editIn deleteIn editEmbedIn cooldown globalCooldown serverCooldown slowmode await awaitFunc awaitReactions async defer createEvent",
    },
  ),
  wiki(
    "community",
    "community",
    "Name a function for announcements, welcomes or events",
    {
      names:
        "publishMessage followChannel welcomeScreen modifyWelcomeScreen onboarding modifyOnboarding createEvent modifyEvent deleteEvent eventData eventUsers serverEvents rulesChannelID systemChannelID",
    },
  ),
  wiki(
    "debug",
    "debugging",
    "Name a function that helps you find out what your code is doing",
    {
      names:
        "log logQuota executionTime error try catch c eval commandName commandTrigger commandFolder scriptLanguage triggerData interactionData ping sendNotification varExists jsonPretty jsonStringify httpStatus httpResult",
    },
  ),
  wiki(
    "status",
    "online-status",
    "Name a function about boosts, badges or someone’s status",
    {
      names:
        "boostCount boostLevel boosterRoleID isBooster listBoosters userBadges hypesquad getUserStatus getCustomStatus setBotStatus setVoiceStatus membersCount",
    },
  ),
  wiki(
    "replaced",
    "has-newer",
    "Name an old function that has a newer replacement",
    {
      names:
        "channelIDFromName giveRole modifyChannelPerms mute takeRole unmute userJoinedDiscord",
    },
  ),
  wiki(
    "sets",
    "moves-people",
    "Name a function that adds or moves people somewhere",
    {
      names:
        "moveMember voiceMoveAll voicePullAll inviteToSpeak threadAddMember giveRole roleGrant setUserRoles createInvite joinThread",
    },
  ),
  wiki("compare", "biggest", "Name a function that compares or ranks things", {
    names:
      "max min median sort clamp checkCondition onlyIf if elseif and or sign userLeaderboard serverLeaderboard globalUserLeaderboard getLeaderboardPosition getLeaderboardValue highestRole lowestRole highestRoleWithPerms lowestRoleWithPerms rolePosition listDifference listIntersection jsonArraySort",
  }),

  name("starts-get", "Name a function that starts with $get", {
    tests: [called(/^get/)],
  }),
  name("starts-only", "Name a function that starts with $only", {
    tests: [called(/^only/)],
  }),
  name("starts-set", "Name a function that starts with $set", {
    tests: [called(/^set/)],
  }),
  name("starts-bot", "Name a function that starts with $bot", {
    tests: [called(/^bot/)],
  }),
  name("starts-message-ish", "Name a function that starts with the letter M", {
    tests: [called(/^m/)],
  }),
  name("starts-e", "Name a function that starts with the letter E", {
    tests: [called(/^e/)],
  }),
  name("starts-f", "Name a function that starts with the letter F", {
    tests: [called(/^f/)],
  }),
  name("starts-i-not-is", "Name a function that starts with I, but not $is", {
    tests: [called(/^i(?!s[A-Z])/)],
  }),
  name(
    "starts-c",
    "Name a function that starts with C, but not $canvas or $channel",
    { tests: [called(/^c(?!anvas|hannel)/)] },
  ),
  name("starts-p", "Name a function that starts with the letter P", {
    tests: [called(/^p/)],
  }),
  name("short", "Name a function with four letters or fewer", {
    tests: [called(/^.{1,4}$/)],
  }),
  name("long", "Name a function with 20 or more letters", {
    tests: [called(/^.{20,}$/)],
  }),
  name(
    "same-letter",
    "Name a function that starts and ends with the same letter",
    { tests: [called(/^(.).+\1$/i)] },
  ),
  name("capitals", "Name a function with four or more capital letters", {
    tests: [called(/([A-Z].*){4}/)],
  }),
  name(
    "lowercase",
    "Name a function with seven or more letters and no capitals",
    { tests: [called(/^[a-z]{7,}$/)] },
  ),
  name("double", "Name a function with a double letter in it", {
    tests: [called(/([a-z])\1/i)],
  }),
  name("no-e", "Name a function without the letter E", {
    tests: [called(/^[^e]+$/i)],
  }),
  name("no-a-e", "Name a function without an A or an E", {
    tests: [called(/^[^ae]+$/i)],
  }),
  name("hides-end", "Name a function that hides the word “end”", {
    tests: [called(/end/i)],
  }),
  name("hides-age", "Name a function that hides the word “age”", {
    tests: [called(/age/i)],
  }),
  name(
    "hides-art",
    "Name a function that hides the word “art”, “ear” or “ice”",
    { tests: [called(/art|ear|ice/i)] },
  ),
  name("hides-ate", "Name a function that hides the word “ate”", {
    tests: [called(/ate/i)],
  }),
  name("hides-in", "Name a function that hides the word “ring” or “pin”", {
    tests: [called(/ring|pin/i)],
  }),
  name(
    "hides-old",
    "Name a function that hides the word “old”, “owl” or “cat”",
    { tests: [called(/old|owl|cat/i)] },
  ),
  name(
    "hides-over",
    "Name a function that hides the word “over”, “top” or “own”",
    { tests: [called(/over|top|own/i)] },
  ),
  name("double-o", "Name a function with “oo”, “ee” or “ss” in it", {
    tests: [called(/oo|ee|ss/i)],
  }),
  name("letter-q-x-z", "Name a function with a Q, X or Z in it", {
    tests: [called(/[qxz]/i)],
  }),
  name("letter-w-y", "Name a function with a W in it", {
    tests: [called(/w/i)],
  }),
  name("ends-t", "Name a function that ends in T, but not Count", {
    tests: [called(/(?<!coun)t$/i)],
  }),
  name("ends-vowel", "Name a function that ends in A, I, O or U", {
    tests: [called(/[aiou]$/i)],
  }),
];
