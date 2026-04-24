class MongoDBService {
    find(Model, filter, options = {}) {
        let query = Model.find(filter);
        if (options.sort) query = query.sort(options.sort);
        return query.lean();
    }

    findOne(Model, filter) {
        return Model.findOne(filter).lean();
    }

    findById(Model, id) {
        return Model.findById(id).lean();
    }

    create(Model, data) {
        return Model.create(data);
    }

    updateOne(Model, filter, data) {
        return Model.updateOne(filter, data);
    }

    updateMany(Model, filter, data) {
        return Model.updateMany(filter, data);
    }

    deleteMany(Model, filter) {
        return Model.deleteMany(filter);
    }

    findOneAndUpdate(Model, filter, data, options = {}) {
        return Model.findOneAndUpdate(filter, data, { ...options, returnDocument: "after" }).lean();
    }

    findByIdAndUpdate(Model, id, data) {
        return Model.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
    }

    aggregate(Model, pipeline) {
        return Model.aggregate(pipeline);
    }
}

export default new MongoDBService();
