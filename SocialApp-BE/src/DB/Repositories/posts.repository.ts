import BaseRepository from "./base.repository.js";
import type { IPosts } from "../../common/Types/interfaces.types.js";
import { Post } from "../models/posts.model.js";


export default class PostsRepository extends BaseRepository<IPosts> {

    constructor() {
        super(Post);
    }

}