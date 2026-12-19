import PostQueries from './Schemas/Query/post.query.js';
import { GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
export const mainSchema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: "QuerySchema",
        fields: {
            ...PostQueries.queryRegister()
        }
    })
});
