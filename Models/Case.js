const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client'
    },
    clientName: {
        type: String
    },
    practice: {
        type: String,
        default: 'Litigation'
    },
    stage: {
        type: String,
        default: 'New'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    team: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    next: {
        type: String,
        default: ''
    },
    value: {
        type: String,
        default: '0'
    },
    status: {
        type: String,
        enum: ['active', 'on_hold', 'closed', 'archived', 'pending'],
        default: 'active'
    },
    description: {
        type: String,
        default: ''
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Indexes for performance
caseSchema.index({ client: 1 });
caseSchema.index({ team: 1 });
caseSchema.index({ status: 1 });
caseSchema.index({ priority: 1 });
caseSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Case', caseSchema);