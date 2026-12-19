import BaseRepository from "./base.repository.js";
import type { IComments } from "../../common/Types/interfaces.types.js";
import Comments from "../models/comments.model.js";


export default class CommentsRepository extends BaseRepository<IComments> {

    constructor() {
        super(Comments);
    }

}