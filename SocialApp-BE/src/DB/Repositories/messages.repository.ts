import BaseRepository from "../../DB/Repositories/base.repository.js";
import { MessagesModel } from "../models/messages.model.js";
import type { IMessage } from "../../common/Types/interfaces.types.js";

export default class MessagesRepository extends BaseRepository<IMessage> {
    constructor() {
        super(MessagesModel);
    }
}