const asyncHandler = require('express-async-handler');
const Member = require('../models/Member');
const Transaction = require('../models/Transaction');


const generateMembershipId = async () => {
  const count = await Member.countDocuments();
  return `LIB-${String(count + 1).padStart(4, '0')}`;
};


const getMembers = asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 12 } = req.query;

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { membershipId: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }
  if (status) query.status = status;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.max(parseInt(limit, 10) || 12, 1);

  const total = await Member.countDocuments(query);
  const members = await Member.find(query)
    .sort({ createdAt: -1 })
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  res.json({
    members,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
  });
});


const getMemberById = asyncHandler(async (req, res) => {
  const member = await Member.findById(req.params.id);
  if (!member) {
    res.status(404);
    throw new Error('Member not found');
  }

  const transactions = await Transaction.find({ member: member._id })
    .populate('book', 'title author isbn coverImage')
    .sort({ createdAt: -1 });

  res.json({ member, transactions });
});


const createMember = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    address,
    membershipType,
    idProofType,
    idProofNumber,
    photo,
    maxBooksAllowed,
  } = req.body;

  if (!name || !email || !phone) {
    res.status(400);
    throw new Error('Name, email and phone are required');
  }

  const membershipId = await generateMembershipId();

  const member = await Member.create({
    membershipId,
    name,
    email,
    phone,
    address,
    membershipType,
    idProofType,
    idProofNumber,
    photo,
    maxBooksAllowed,
  });

  res.status(201).json(member);
});


const updateMember = asyncHandler(async (req, res) => {
  const member = await Member.findById(req.params.id);
  if (!member) {
    res.status(404);
    throw new Error('Member not found');
  }

  Object.assign(member, req.body);
  await member.save();

  res.json(member);
});


const deleteMember = asyncHandler(async (req, res) => {
  const member = await Member.findById(req.params.id);
  if (!member) {
    res.status(404);
    throw new Error('Member not found');
  }

  const activeLoans = await Transaction.countDocuments({
    member: member._id,
    status: { $in: ['Issued', 'Overdue'] },
  });

  if (activeLoans > 0) {
    res.status(400);
    throw new Error('Cannot delete a member with books currently issued to them');
  }

  await member.deleteOne();
  res.json({ message: 'Member removed' });
});

module.exports = {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
};
