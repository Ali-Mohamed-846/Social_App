import BaseRepository from "../../DB/Repositories/base.repository.js";
import { conversationModel } from "../models/conversation.model.js";
export default class ConversationRepository extends BaseRepository {
    constructor() {
        super(conversationModel);
    }
}
