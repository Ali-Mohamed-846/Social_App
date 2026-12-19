import { GraphQLList } from "graphql";
import postsArgs from "../../Args/posts.args.js";
import postResolver from "../../Resolvers/post.resolver.js";
import PostType from "../../Types/posts.types.js";
class PostQueries {
    queryRegister() {
        return { listPost: {
                type: new GraphQLList(PostType),
                args: postsArgs,
                resolve: postResolver.listPosts
            }
        };
    }
}
export default new PostQueries();
