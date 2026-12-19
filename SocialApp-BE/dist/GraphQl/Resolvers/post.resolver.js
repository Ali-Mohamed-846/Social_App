import PostsRepository from "../../DB/Repositories/posts.repository.js";
import { Types } from "mongoose";
class PostResolver {
    postRepo = new PostsRepository();
    listPosts = async (_, args) => {
        const posts = await this.postRepo.findDocuments({ createdBy: new Types.ObjectId(args.userId) });
        return posts;
    };
}
export default new PostResolver();
