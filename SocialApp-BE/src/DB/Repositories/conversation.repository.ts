import BaseRepository from "../../DB/Repositories/base.repository.js";
import { conversationModel } from "../models/conversation.model.js";
import type { IConversation } from "../../common/Types/interfaces.types.js";

export default class ConversationRepository extends BaseRepository<IConversation> {
    constructor() {
        super(conversationModel);
    }
}