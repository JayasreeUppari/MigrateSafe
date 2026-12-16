
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            default: ''
        },
        sourceEnv: {
            type: String,
            required: true
        },
        targetEnv: {
            type: String,
            required: true
        },
        status: {
            type: String,
            default: 'planning'
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true }  ,
        toObject: { virtuals: true }
    }
);

module.exports = mongoose.model('Project', projectSchema);
