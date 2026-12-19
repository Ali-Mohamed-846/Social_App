import BaseRepository from "../../DB/Repositories/base.repository.js";
import { MessagesModel } from "../models/messages.model.js";
export default class MessagesRepository extends BaseRepository {
    constructor() {
        super(MessagesModel);
    }
}
