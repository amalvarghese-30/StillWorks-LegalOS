const mongoose = require('mongoose');

const hearingSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    caseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Case',
        required: true
    },
    clientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: ''
    },
    court: {
        type: String,
        required: true
    },
    bench: {
        type: String,
        default: ''
    },
    judge: {
        type: String,
        default: ''
    },
    courtHall: {
        type: String,
        default: ''
    },
    roomNumber: {
        type: String,
        default: ''
    },
    virtualUrl: {
        type: String,
        default: ''
    },
    hearingType: {
        type: String,
        enum: ['oral', 'written', 'virtual', 'hybrid'],
        default: 'oral'
    },
    status: {
        type: String,
        enum: ['scheduled', 'confirmed', 'adjourned', 'in_progress', 'completed', 'judgment_reserved', 'disposed', 'cancelled'],
        default: 'scheduled'
    },
    scheduledAt: {
        type: Date,
        required: true
    },
    endAt: {
        type: Date,
        required: true
    },
    result: {
        type: String,
        default: ''
    },
    outcome: {
        type: String,
        default: ''
    },
    nextHearingDate: {
        type: Date,
        default: null
    },
    notes: {
        type: String,
        default: ''
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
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
hearingSchema.index({ caseId: 1 });
hearingSchema.index({ clientId: 1 });
hearingSchema.index({ assignedTo: 1 });
hearingSchema.index({ status: 1 });
hearingSchema.index({ scheduledAt: 1 });
hearingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Hearing', hearingSchema);