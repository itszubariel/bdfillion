const words = (text: string) => text.trim().split(/\s+/);

export const iconic = words(`
nomention title description color footer image thumbnail message username authorID mentioned
if else elseif endif random ban kick var setVar getVar setUserVar getUserVar addField addButton
sendMessage ping userAvatar authorAvatar serverName channelID guildID reply onlyIf cooldown
deletecommand clear giveRole takeRole mute sum author ephemeral addReactions randomText
userID channelSendMessage membersCount serverIcon onlyPerms timeout dm
`);

export const known = words(`
setServerVar getServerVar footerIcon authorIcon addTimestamp unban unmute untimeout sub multi
divide calculate round stop and or roleGrant createChannel deleteChannels createRole deleteRole
hasRole roleID roleName channelName nickname displayName argsCheck argCount onlyAdmin onlyForUsers
onlyForRoles onlyForChannels onlyBotPerms onlyNSFW isBot isAdmin isBanned isNumber isBoolean
checkCondition checkContains replaceText toUppercase toLowercase toTitleCase splitText textSplit
joinSplitText getTextSplitLength editSplitText removeSplitTextElement
getTextSplitIndex charCount startsWith endsWith editMessage deleteMessage deleteIn editIn replyIn
sendEmbedMessage useChannel mentionedChannels mentionedRoles noMentionMessage serverOwner
serverCount roleCount channelCount userRoles userPerms userBanner userBadges creationDate
userJoined getUserStatus getCustomStatus uptime botID botOwnerID botLeave botTyping serverInfo
userInfo getServerInvite serverCooldown globalCooldown getCooldown changeCooldownTime
userLeaderboard serverLeaderboard globalUserLeaderboard getLeaderboardPosition
getLeaderboardValue resetUserVar resetServerVar getChannelVar setChannelVar newSelectMenu
addSelectMenuOption newModal addTextInput input editButton removeButtons removeComponent defer
time date day month year hour minute second httpGet httpPost httpResult httpAddHeader httpStatus
jsonParse json jsonSet jsonArray jsonExists webhookSend webhookCreate webhookDelete try catch
endtry error async endasync await awaitFunc eval c newTicket closeTicket isTicket startThread
slowmode getSlowmode moveMember changeUsername changeUsernameWithID pinMessage tts allowMention
randomString randomUser randomUserID randomMention blackListIDs blackListUsers blackListRoles
blackListServers suppressErrors embeddedURL url messageID repeatMessage modulo ceil floor sqrt
max min sort numberSeparator voiceUserLimit voiceUserCount emoteCount emojiName customEmoji
addEmoji removeEmoji isMentioned isInteger isBooster userExists roleExists channelExists
varExists serverEmojis colorRole modifyRole modifyChannel modifyChannelPerms onlyForIDs
onlyForServers hasAnyRole hasAllRoles highestRole lowestRole rolePosition channelTopic
channelType boostCount boostLevel cropText trimContent trimSpace afkChannelID categoryID
categoryCount authorOfMessage getMessage getEmbedData interactionData customID
channelIDFromName findUser findRole findChannel discriminator dmChannelID isSlash bulkBan
`);
