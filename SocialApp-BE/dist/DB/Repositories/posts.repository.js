import BaseRepository from "./base.repository.js";
import { Post } from "../models/posts.model.js";
export default class PostsRepository extends BaseRepository {
    constructor() {
        super(Post);
    }
}
