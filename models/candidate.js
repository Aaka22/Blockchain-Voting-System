const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const CandidateSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: false, // Removed requirement
        default: ''
    },
    election_address: {
        type: String,
        required: true
    },
    registered_at: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('CandidateList', CandidateSchema);
