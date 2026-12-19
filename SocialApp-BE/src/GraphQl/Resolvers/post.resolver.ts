import PostsRepository from "../../DB/Repositories/posts.repository.js";
import { Types } from "mongoose";

class PostResolver {
    private postRepo: PostsRepository = new PostsRepository();

    listPosts = async (_: unknown, args: { userId: string }) => {

        const posts = await this.postRepo.findDocuments({createdBy: new Types.ObjectId(args.userId)});

        return posts;
    };
}

export default new PostResolver();