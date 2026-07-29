const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['individual', 'corporate', 'government', 'trust', 'society', 'builder', 'developer'],
        default: 'individual'
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'prospect', 'former', 'blocked', 'archived'],
        default: 'active'
    },
    industry: {
        type: String,
        default: ''
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    risk: {
        type: String,
        enum: ['Low', 'Med', 'High'],
        default: 'Low'
    },
    relSince: {
        type: String,
        default: ''
    },
    contacts: [{
        name: String,
        role: String,
        email: String,
        phone: String,
        isPrimary: Boolean,
        isBilling: Boolean,
        isLegal: Boolean
    }],
    address: {
        line1: String,
        line2: String,
        city: String,
        state: String,
        country: String,
        pinCode: String,
        type: {
            type: String,
            enum: ['registered', 'billing', 'shipping', 'other'],
            default: 'registered'
        }
    },
    taxInfo: {
        pan: String,
        gst: String,
        cin: String,
        tan: String,
        incorporationDate: Date
    },
    notes: {
        type: String,
        default: ''
    },
    tags: [String],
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
clientSchema.index({ name: 1 });
clientSchema.index({ owner: 1 });
clientSchema.index({ status: 1 });
clientSchema.index({ type: 1 });
clientSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Client', clientSchema);