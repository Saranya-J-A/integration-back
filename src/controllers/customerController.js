const asyncHandler = require('express-async-handler');
const Customer = require('../models/Customer.js');

// @desc    Create a new customer
// @route   POST /api/customers
// @access  Private
const createCustomer = asyncHandler(async (req, res) => {
  const { name, email, phone, company, notes } = req.body;
  if (!name) {
    res.status(400);
    throw new Error('Customer name is required');
  }

  const customer = await Customer.create({
    name,
    email,
    phone,
    company,
    notes,
    owner: req.user._id
  });

  res.status(201).json(customer);
});

// @desc    Get all customers for logged-in user (with simple pagination)
// @route   GET /api/customers
// @access  Private
const getCustomers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const skip = (page - 1) * limit;

  const query = { owner: req.user._id };

  const [total, customers] = await Promise.all([
    Customer.countDocuments(query),
    Customer.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit)
  ]);

  res.json({
    total,
    page,
    limit,
    data: customers
  });
});

// @desc    Get single customer by id
// @route   GET /api/customers/:id
// @access  Private
const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }
  if (customer.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Access denied');
  }
  res.json(customer);
});

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }
  if (customer.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Access denied');
  }

  const { name, email, phone, company, notes } = req.body;
  if (name !== undefined) customer.name = name;
  if (email !== undefined) customer.email = email;
  if (phone !== undefined) customer.phone = phone;
  if (company !== undefined) customer.company = company;
  if (notes !== undefined) customer.notes = notes;

  const updated = await customer.save();
  res.json(updated);
});

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }
  if (customer.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Access denied');
  }

  await customer.remove();
  res.json({ message: 'Customer removed' });
});

module.exports = {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer
};
