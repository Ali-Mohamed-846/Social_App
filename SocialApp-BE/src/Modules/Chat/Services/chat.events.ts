
import { Socket } from "socket.io";
import { ChatService } from "./chat.services.js";

export class ChatEvents {
  private chatService: ChatService = new ChatService();

  constructor(private socket: Socket) {}

  sendPrivateMessageEvent() {
    this.socket.on("send-private-message", async (data) => {
      try {
        await this.chatService.sendPrivateMessage(this.socket, data);
      } catch (error: any) {
        this.socket.emit("server_error", {
          message: error.message
        });
      }
    });
  }

  getConversationMessagesEvent() {
    this.socket.on("get-chat-history", async (data: string) => {
      try {
        await this.chatService.getConversationMessages(this.socket, data);
      } catch (error: any) {
        this.socket.emit("server_error", {
          message: error.message
        });
      }
    });
  }

  sendGroupMessageEvent() {
    this.socket.on("send-group-message", async (data) => {
      try {
        await this.chatService.sendGroupMessage(this.socket, data);
      } catch (error: any) {
        this.socket.emit("server_error", {
          message: error.message
        });
      }
    });
  }

  getGroupHistoryEvent() {
    this.socket.on("get-group-chat", async (data: string) => {
      try {
        await this.chatService.getGroupHistory(this.socket, data);
      } catch (error: any) {
        this.socket.emit("server_error", {
          message: error.message
        });
      }
    });
  }
}
