const mongoose = require('mongoose');

const brownieSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    enum: ['Classic Brownies', 'Eggless Brownies', 'Healthy Options', 'Specialty Brownies', 'Special Occasions'],
    default: 'Classic Brownies'
  },
  image: {
    type: String,
    default: 'brownie-default.jpg'
  },
  ingredients: [String],
  available: {
    type: Boolean,
    default: true
  },
  popular: {
    type: Boolean,
    default: false
  },
  weight: {
    type: String,
    default: '250gm'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Brownie', brownieSchema);
