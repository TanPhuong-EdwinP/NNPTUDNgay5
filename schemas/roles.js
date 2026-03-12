let mongoose = require('mongoose');

let roleSchema = mongoose.Schema({
    name: {
        type: String,
        unique: true,
        required: true
    },
    description: {
        type: String,
        default: ""
    },
    isDeleted: { // For soft delete
        type: Boolean,
        default: false
    }
}, {
    timestamps: true // Adds createdAt and updatedAt
});

module.exports = mongoose.model('role', roleSchema);