const mongoose = require('mongoose');

/**
 * Payment Schema
 * Stores payment transaction details for bookings
 */
const paymentSchema = new mongoose.Schema(
  {
    // Payment Reference
    transactionId: {
      type: String,
      required: [true, 'Transaction ID is required'],
      unique: true,
      index: true
    },
    
    paymentGatewayId: {
      type: String,
      default: null,
      index: true
    },
    
    // Booking Reference
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking reference is required'],
      index: true
    },
    
    // User Reference
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true
    },
    
    // Payment Amount
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative']
    },
    
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD', 'EUR']
    },
    
    amountRefunded: {
      type: Number,
      default: 0,
      min: [0, 'Refund amount cannot be negative']
    },
    
    // Payment Method
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      enum: ['credit_card', 'debit_card', 'upi', 'wallet', 'net_banking'],
      index: true
    },
    
    // Payment Details
    paymentDetails: {
      cardType: String,           // For card payments
      cardLast4Digits: String,    // Last 4 digits of card
      cardExpiryMonth: Number,
      cardExpiryYear: Number,
      upiId: String,              // For UPI payments
      walletProvider: String,     // For wallet payments
      bankName: String            // For net banking
    },
    
    // Payment Status
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
      index: true
    },
    
    failureReason: {
      type: String,
      default: null
    },
    
    // Billing Information
    billingName: {
      type: String,
      required: [true, 'Billing name is required'],
      trim: true
    },
    
    billingEmail: {
      type: String,
      required: [true, 'Billing email is required'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format']
    },
    
    billingPhone: {
      type: String,
      required: [true, 'Billing phone is required']
    },
    
    billingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    
    // Invoice Details
    invoiceNumber: {
      type: String,
      default: null,
      unique: true,
      sparse: true
    },
    
    invoiceGeneratedAt: {
      type: Date,
      default: null
    },
    
    invoiceUrl: {
      type: String,
      default: null
    },
    
    // Receipt
    receiptNumber: {
      type: String,
      default: null,
      unique: true,
      sparse: true
    },
    
    receiptGeneratedAt: {
      type: Date,
      default: null
    },
    
    // Refund Information
    refundStatus: {
      type: String,
      enum: ['none', 'pending', 'completed', 'failed'],
      default: 'none'
    },
    
    refundInitiatedAt: {
      type: Date,
      default: null
    },
    
    refundCompletedAt: {
      type: Date,
      default: null
    },
    
    refundTransactionId: {
      type: String,
      default: null
    },
    
    refundReason: {
      type: String,
      default: null
    },
    
    // Verification & Security
    is3DSecureVerified: {
      type: Boolean,
      default: false
    },
    
    cvvVerified: {
      type: Boolean,
      default: false
    },
    
    // Gateway Response
    gatewayResponse: {
      type: Object,
      default: null
    },
    
    gatewayResponseCode: {
      type: String,
      default: null
    },
    
    gatewayResponseMessage: {
      type: String,
      default: null
    },
    
    // Tax Information (GST)
    gstNumber: {
      type: String,
      default: null
    },
    
    gstAmount: {
      type: Number,
      default: 0,
      min: [0, 'GST cannot be negative']
    },
    
    // IP & Device Info (for fraud detection)
    ipAddress: {
      type: String,
      default: null
    },
    
    deviceInfo: {
      userAgent: String,
      platform: String,
      browser: String
    },
    
    // Retry Information
    retryCount: {
      type: Number,
      default: 0,
      max: [3, 'Maximum retry attempts exceeded']
    },
    
    lastRetryAt: {
      type: Date,
      default: null
    },
    
    // Metadata
    metadata: {
      orderNotes: String,
      customFields: Object
    },
    
    // Timestamps
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    
    updatedAt: {
      type: Date,
      default: Date.now
    },
    
    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: false
  }
);

// ============================================
// INDEXES
// ============================================

paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ booking: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ 'paymentDetails.cardLast4Digits': 1 });

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Update updatedAt timestamp
 */
paymentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Generate transaction ID if not present
 */
paymentSchema.pre('save', async function(next) {
  if (!this.transactionId) {
    const timestamp = Date.now().toString().slice(-10);
    const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    this.transactionId = `TXN${timestamp}${random}`;
  }
  next();
});

// ============================================
// METHODS
// ============================================

/**
 * Mark payment as completed
 */
paymentSchema.methods.markAsCompleted = async function(gatewayTransactionId = null) {
  this.status = 'completed';
  this.completedAt = Date.now();
  if (gatewayTransactionId) {
    this.paymentGatewayId = gatewayTransactionId;
  }
  return await this.save();
};

/**
 * Mark payment as failed
 */
paymentSchema.methods.markAsFailed = async function(reason, gatewayResponse = null) {
  this.status = 'failed';
  this.failureReason = reason;
  if (gatewayResponse) {
    this.gatewayResponse = gatewayResponse;
  }
  return await this.save();
};

/**
 * Process refund
 */
paymentSchema.methods.processRefund = async function(refundAmount, reason = 'User requested') {
  if (this.status !== 'completed') {
    throw new Error('Only completed payments can be refunded');
  }
  
  if (refundAmount > this.amount) {
    throw new Error('Refund amount cannot exceed payment amount');
  }
  
  this.refundStatus = 'pending';
  this.amountRefunded = refundAmount;
  this.refundInitiatedAt = Date.now();
  this.refundReason = reason;
  
  return await this.save();
};

/**
 * Complete refund
 */
paymentSchema.methods.completeRefund = async function(refundTransactionId = null) {
  if (this.refundStatus !== 'pending') {
    throw new Error('Refund is not pending');
  }
  
  this.refundStatus = 'completed';
  this.refundCompletedAt = Date.now();
  this.status = 'refunded';
  if (refundTransactionId) {
    this.refundTransactionId = refundTransactionId;
  }
  
  return await this.save();
};

/**
 * Get payment summary
 */
paymentSchema.methods.getPaymentSummary = function() {
  return {
    transactionId: this.transactionId,
    amount: this.amount,
    paymentMethod: this.paymentMethod,
    status: this.status,
    createdAt: this.createdAt,
    completedAt: this.completedAt,
    amountRefunded: this.amountRefunded
  };
};

/**
 * Mask card details
 */
paymentSchema.methods.getMaskedCardDetails = function() {
  if (this.paymentMethod !== 'credit_card' && this.paymentMethod !== 'debit_card') {
    return null;
  }
  
  return `${this.paymentDetails.cardType} ending in ${this.paymentDetails.cardLast4Digits}`;
};

/**
 * Get formatted amount
 */
paymentSchema.methods.getFormattedAmount = function() {
  return `${this.currency} ${this.amount.toFixed(2)}`;
};

/**
 * Retry payment
 */
paymentSchema.methods.retryPayment = async function() {
  if (this.retryCount >= 3) {
    throw new Error('Maximum retry attempts exceeded');
  }
  
  this.status = 'pending';
  this.retryCount += 1;
  this.lastRetryAt = Date.now();
  this.failureReason = null;
  
  return await this.save();
};

// ============================================
// STATIC METHODS
// ============================================

/**
 * Find payments by user
 */
paymentSchema.statics.findByUser = function(userId) {
  return this.find({ user: userId }).sort({ createdAt: -1 });
};

/**
 * Find completed payments
 */
paymentSchema.statics.findCompletedPayments = function() {
  return this.find({ status: 'completed' });
};

/**
 * Find failed payments
 */
paymentSchema.statics.findFailedPayments = function() {
  return this.find({ status: 'failed' });
};

/**
 * Get revenue report
 */
paymentSchema.statics.getRevenueReport = async function(startDate, endDate) {
  return await this.aggregate([
    {
      $match: {
        status: 'completed',
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    },
    {
      $group: {
        _id: null,
        totalTransactions: { $sum: 1 },
        totalRevenue: { $sum: '$amount' },
        totalRefunds: { $sum: '$amountRefunded' },
        netRevenue: {
          $sum: { $subtract: ['$amount', '$amountRefunded'] }
        }
      }
    }
  ]);
};

/**
 * Find pending refunds
 */
paymentSchema.statics.findPendingRefunds = function() {
  return this.find({ refundStatus: 'pending' }).sort({ refundInitiatedAt: 1 });
};

/**
 * Get payment method statistics
 */
paymentSchema.statics.getPaymentMethodStats = async function(startDate, endDate) {
  return await this.aggregate([
    {
      $match: {
        status: 'completed',
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    },
    {
      $group: {
        _id: '$paymentMethod',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        avgAmount: { $avg: '$amount' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

/**
 * Find failed transactions for retry
 */
paymentSchema.statics.findForRetry = function() {
  return this.find({
    status: 'failed',
    retryCount: { $lt: 3 }
  }).sort({ createdAt: 1 });
};

// ============================================
// CREATE MODEL
// ============================================

module.exports = mongoose.model('Payment', paymentSchema);
