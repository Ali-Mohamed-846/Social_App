export default class BaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    createDocument(data) {
        return this.model.create(data);
    }
    findDocumentById(_id) {
        return this.model.findById(_id).select("-password").exec();
    }
    findOneDocument(filters = {}) {
        return this.model.findOne(filters).exec();
    }
    findOneAndUpdateDocument(filters, updates, options = {}) {
        return this.model.findOneAndUpdate(filters, updates, options).exec();
    }
    findDocuments(filters = {}, projection = null, options = {}) {
        return this.model.find(filters, projection, options).exec();
    }
    updateDocument(_id, data) {
        return this.model.findByIdAndUpdate(_id, data, { new: true }).select("-password").exec();
    }
    deleteDocument(_id) {
        return this.model.deleteOne({ _id }).exec();
    }
    findOneAndDeleteDocument(filters) {
        return this.model.findOneAndDelete(filters).exec();
    }
    countDocuments(filters = {}) {
        return this.model.countDocuments(filters).exec();
    }
    updateManyDocuments(filters, updates) {
        return this.model.updateMany(filters, updates).exec();
    }
    deleteManyDocuments(filters) {
        return this.model.deleteMany(filters).exec();
    }
}
