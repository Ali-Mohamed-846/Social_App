import { GraphQLID, GraphQLNonNull } from "graphql";

const postsArgs = {
    userId: {
        type: new GraphQLNonNull(GraphQLID)
    }
};

export default postsArgs;