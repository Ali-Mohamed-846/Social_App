import {
    GraphQLObjectType,
    GraphQLID,
    GraphQLString
} from "graphql";

const PostType = new GraphQLObjectType({
    name: "Post",
    fields: {
        _id: {
            type: GraphQLID
        },
        createdBy: {
            type: GraphQLID
        },
        caption: {
            type: GraphQLString
        },
        image: {
            type: GraphQLString
        }
    }
});

export default PostType;