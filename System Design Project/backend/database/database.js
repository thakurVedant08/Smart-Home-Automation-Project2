const fs = require('fs');
const crypto = require('crypto');

class MockCollection {
    constructor(name) {
        this.name = name;
        this.data = [];
        this.load();
    }
    load() {
        try { if(fs.existsSync(`./${this.name}.json`)) this.data = JSON.parse(fs.readFileSync(`./${this.name}.json`)); } catch(e){}
    }
    save() {
        fs.writeFileSync(`./${this.name}.json`, JSON.stringify(this.data, null, 2));
    }
    async find(query) {
        return this.data.filter(item => {
            for(let key in query) { if(item[key] !== query[key]) return false; }
            return true;
        });
    }
    async findOne(query) {
        const results = await this.find(query);
        return results[0] || null;
    }
    async findOneAndUpdate(query, update, options) {
        let item = await this.findOne(query);
        if(item) { Object.assign(item, update); this.save(); }
        return item;
    }
    async findByIdAndUpdate(id, update) {
        let idx = this.data.findIndex(i => i._id === id);
        if(idx !== -1) { Object.assign(this.data[idx], update); this.save(); return this.data[idx]; }
        return null;
    }
    async findOneAndDelete(query) {
        let idx = this.data.findIndex(item => {
            for(let key in query) { if(item[key] !== query[key]) return false; }
            return true;
        });
        if(idx !== -1) { this.data.splice(idx, 1); this.save(); }
    }
    async insertMany(items) {
        items.forEach(i => { i._id = crypto.randomUUID(); this.data.push(i); });
        this.save();
    }
    async countDocuments() { return this.data.length; }
}

const collections = {
    users: new MockCollection('users'),
    devices: new MockCollection('devices'),
    routines: new MockCollection('routines'),
    automations: new MockCollection('automations')
};

class GenericModel {
    constructor(collectionName, data) {
        Object.defineProperty(this, '_collection', {
            value: collections[collectionName],
            enumerable: false,
            writable: true
        });
        Object.assign(this, data);
    }
    async save() {
        if(!this._id) this._id = crypto.randomUUID();
        this._collection.data.push(this);
        this._collection.save();
        return this;
    }
}

// Proxies for static methods
const createProxy = (collectionName) => {
    const col = collections[collectionName];
    const ModelClass = class extends GenericModel {
        constructor(data) { super(collectionName, data); }
    };
    ModelClass.find = col.find.bind(col);
    ModelClass.findOne = col.findOne.bind(col);
    ModelClass.findOneAndUpdate = col.findOneAndUpdate.bind(col);
    ModelClass.findByIdAndUpdate = col.findByIdAndUpdate.bind(col);
    ModelClass.findOneAndDelete = col.findOneAndDelete.bind(col);
    ModelClass.insertMany = col.insertMany.bind(col);
    return ModelClass;
};

module.exports = { createProxy };
