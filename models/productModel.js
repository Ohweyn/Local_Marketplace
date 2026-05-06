const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'A product must have a name'],
    unique: true,
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'A product must have a price']
  },
  priceDiscount: {
    type: Number,
    validate: {
      validator: function(val) {
        return val < this.price;
      },
      message: 'Discount price {{VALUE}} should be below regular price'
    }
  },
  category: {
    type: String,
    required: [true, 'A product must have a category'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxLength: [50, 'Description must not exceed 50 characters']
  },
  seller: {
    type: String,
    required: [true, 'A product must have a seller'],
    trim: true
  },
  ratingsAverage: {
    type: Number,
    default: 4.5
  },
  productSlug: String,
  postedDate: {
    type: Date
  },
  premiumProduct: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual Property
productSchema.virtual('daysPosted').get(function() {
  if (!this.postedDate) return null;
  const now = new Date();
  const diff = now - new Date(this.postedDate);
  return Math.floor(diff / (1000 * 60 * 60 * 24));
});

// Document Middleware
productSchema.pre('save', function(next) {
  this.productSlug = slugify(this.name, { lower: false, upper: true });
  next();
});

// Query Middleware
productSchema.pre(/^find/, function(next) {
  this.find({ premiumProduct: { $ne: true } });
  this.start = Date.now();
  next();
});

// Aggregate Middleware
productSchema.pre('aggregate', function(next) {
  this.pipeline().unshift({ $match: { premiumProduct: { $ne: true } } });
  next();
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;