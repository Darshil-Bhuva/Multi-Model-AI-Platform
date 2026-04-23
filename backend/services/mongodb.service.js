class MongoDBService {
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

    findByIdAndUpdate(Model, id, data) {
        return Model.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
    }
}

export default new MongoDBService();
