import BaseRepository from "./base.repository.js";
import Comments from "../models/comments.model.js";
export default class CommentsRepository extends BaseRepository {
    constructor() {
        super(Comments);
    }
}
