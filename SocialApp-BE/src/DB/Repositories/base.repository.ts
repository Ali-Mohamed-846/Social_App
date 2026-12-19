
import type {
    Model,
    UpdateQuery,
    QueryFilter,
    QueryOptions,
    ProjectionType,
    DeleteResult,
    HydratedDocument,
    Types
} from "mongoose";

export default class BaseRepository<TDocument> {

    model: Model<TDocument>;

    constructor(model: Model<TDocument>) {
        this.model = model;
    }

    createDocument(
        data: Partial<TDocument>
    ): Promise<HydratedDocument<TDocument>> {
        return this.model.create(data);
    }

    findDocumentById(
        _id: Types.ObjectId
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findById(_id).select("-password").exec();
    }

    findOneDocument(
        filters: QueryFilter<TDocument> = {}
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOne(filters).exec();
    }

    findOneAndUpdateDocument(
        filters: QueryFilter<TDocument>,
        updates: UpdateQuery<TDocument>,
        options: QueryOptions<TDocument> = {}
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOneAndUpdate(
            filters,
            updates,
            options
        ).exec();
    }

    findDocuments(
        filters: QueryFilter<TDocument> = {},
        projection: ProjectionType<TDocument> | null = null,
        options: QueryOptions<TDocument> = {}
    ): Promise<HydratedDocument<TDocument>[]> {
        return this.model.find(filters, projection, options).exec();
    }

    updateDocument(
        _id: Types.ObjectId | string,
        data: UpdateQuery<TDocument>
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findByIdAndUpdate(_id,data,{ new: true }).select("-password").exec();
    }

    deleteDocument(_id: string): Promise<DeleteResult> {
        return this.model.deleteOne({ _id }).exec();
    }

    findOneAndDeleteDocument(
        filters: QueryFilter<TDocument>
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOneAndDelete(filters).exec();
    }

    countDocuments(
        filters: QueryFilter<TDocument> = {}
    ): Promise<number> {
        return this.model.countDocuments(filters).exec();
    }
    updateManyDocuments(
    filters: QueryFilter<TDocument>,
    updates: UpdateQuery<TDocument>
) {
    return this.model.updateMany(filters, updates).exec();
}

deleteManyDocuments(
    filters: QueryFilter<TDocument>
) {
    return this.model.deleteMany(filters).exec();
}
}
