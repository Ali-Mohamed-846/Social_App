
import { Socket } from "socket.io";
import { Types } from "mongoose";
import ConversationRepository from "../../../DB/Repositories/conversation.repository.js";
import MessagesRepository from "../../../DB/Repositories/messages.repository.js";
import FollowRepository from "../../../DB/Repositories/follow.repository.js";
import UserRepository from "../../../DB/Repositories/user.repository.js";
import { getIo } from "../../../Gateways/socketio.gateways.js";
import { BadRequestException } from "../../../common/Utils/Errors/exception.error.js";

export class ChatService {
  private conversationRepository = new ConversationRepository();
  private messagesRepository = new MessagesRepository();
  private followRepository = new FollowRepository();
  private userRepo = new UserRepository();

 

  async joinPrivateChat(socket: Socket, targetUserId: string) {
    const userId = socket.data.userId;

    let conversation = await this.conversationRepository.findOneDocument({
      type: "direct",
      members: { $all: [userId, targetUserId] }
    });

    if (!conversation) {
      conversation = await this.conversationRepository.createDocument({
        type: "direct",
        members: [userId, targetUserId]
      });
    }

    socket.join(conversation._id.toString());

    return conversation;
  }

  async sendPrivateMessage(socket: Socket, data: unknown) {
    const { text, targetUserId } = data as {
      text: string;
      targetUserId: string;
    };

    const conversation = await this.joinPrivateChat(socket, targetUserId);

    const message = await this.messagesRepository.createDocument({
      text,
      conversationId: conversation._id,
      senderId: socket.data.userId
    });

    getIo()?.to(conversation._id.toString()).emit("message-sent", message);
  }

  async getConversationMessages(socket: Socket, targetUserId: string) {
    const conversation = await this.joinPrivateChat(socket, targetUserId);

    const messages = await this.messagesRepository.findDocuments({
      conversationId: conversation._id
    });

    socket.emit("chat-history", messages);
  }



  async createGroup(
    creatorId: string,
    name: string,
    memberIds: string[]
  ) {
    if (
      !Types.ObjectId.isValid(creatorId) ||
      !memberIds.every(id => Types.ObjectId.isValid(id))
    ) {
      throw new BadRequestException("Invalid ID");
    }

    if (memberIds.includes(creatorId)) {
      throw new BadRequestException("You cannot add yourself");
    }

    const uniqueMemberIds = [...new Set<string>(memberIds)];

    if (uniqueMemberIds.length !== memberIds.length) {
      throw new BadRequestException("Duplicate members are not allowed");
    }

    const memberObjectIds = uniqueMemberIds.map(
      id => new Types.ObjectId(id)
    );

    const creatorObjectId = new Types.ObjectId(creatorId);

    const members = await this.userRepo.findDocuments({
      _id: { $in: memberObjectIds }
    });

    if (members.length !== uniqueMemberIds.length) {
      throw new BadRequestException("Some members not found");
    }

    const followers = await this.followRepository.findDocuments({
      follower: { $in: memberObjectIds },
      following: creatorObjectId
    });

    if (followers.length !== uniqueMemberIds.length) {
      throw new BadRequestException(
        "All members must follow you to join the group"
      );
    }

    const group = await this.conversationRepository.createDocument({
      type: "group",
      name,
      members: [creatorObjectId, ...memberObjectIds]
    });

    return group;
  }



  async joinChatGroup(socket: Socket, targetGroupId: string) {
    if (!Types.ObjectId.isValid(targetGroupId)) {
      throw new BadRequestException("Invalid group ID");
    }

    const conversation = await this.conversationRepository.findOneDocument({
      _id: targetGroupId,
      type: "group",
      members: socket.data.userId
    });

    if (!conversation) {
      throw new BadRequestException(
        "Group not found or you are not a member"
      );
    }

    socket.join(conversation._id.toString());

    return conversation;
  }

  async sendGroupMessage(socket: Socket, data: unknown) {
    const { text, targetGroupId } = data as {
      text: string;
      targetGroupId: string;
    };

    const conversation = await this.joinChatGroup(socket, targetGroupId);

    const message = await this.messagesRepository.createDocument({
      text,
      conversationId: conversation._id,
      senderId: socket.data.userId
    });

    getIo()?.to(conversation._id.toString()).emit("message-sent", message);
  }

  async getGroupHistory(socket: Socket, targetGroupId: string) {
    const conversation = await this.joinChatGroup(socket, targetGroupId);

    const messages = await this.messagesRepository.findDocuments({
      conversationId: conversation._id
    });

    socket.emit("group-chat-history", messages);
  }
}
