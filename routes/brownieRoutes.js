const express = require('express');
const router = express.Router();
const Brownie = require('../models/Brownie');

// Get all brownies
router.get('/', async (req, res) => {
  try {
    const brownies = await Brownie.find();
    res.json(brownies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single brownie
router.get('/:id', async (req, res) => {
  try {
    const brownie = await Brownie.findById(req.params.id);
    if (!brownie) {
      return res.status(404).json({ message: 'Brownie not found' });
    }
    res.json(brownie);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create brownie
router.post('/', async (req, res) => {
  const brownie = new Brownie({
    name: req.body.name,
    description: req.body.description,
    price: req.body.price,
    image: req.body.image,
    ingredients: req.body.ingredients,
    available: req.body.available
  });

  try {
    const newBrownie = await brownie.save();
    res.status(201).json(newBrownie);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update brownie
router.put('/:id', async (req, res) => {
  try {
    const brownie = await Brownie.findById(req.params.id);
    if (!brownie) {
      return res.status(404).json({ message: 'Brownie not found' });
    }

    Object.keys(req.body).forEach(key => {
      brownie[key] = req.body[key];
    });

    const updatedBrownie = await brownie.save();
    res.json(updatedBrownie);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete brownie
router.delete('/:id', async (req, res) => {
  try {
    const brownie = await Brownie.findById(req.params.id);
    if (!brownie) {
      return res.status(404).json({ message: 'Brownie not found' });
    }
    await brownie.deleteOne();
    res.json({ message: 'Brownie deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
