import { Socket } from "socket.io";
import { ChatEvents } from "./chat.events.js";
export const ChatInitiation = (socket) => {
    const chatEvents = new ChatEvents(socket);
    chatEvents.sendPrivateMessageEvent();
    chatEvents.getConversationMessagesEvent();
    chatEvents.getGroupHistoryEvent();
    chatEvents.sendGroupMessageEvent();
};
