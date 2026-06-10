const User = require('../models/User');

// GET /api/members — librarian, admin
const getAllMembers = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = { role: 'member' };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) filter.status = status;

    const members = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: members.length, members });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/members/:id/status — admin only
const updateMemberStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be "active" or "suspended".' });
    }

    const member = await User.findOne({ _id: req.params.id, role: 'member' });
    if (!member) return res.status(404).json({ success: false, message: 'Member not found.' });

    member.status = status;
    await member.save();

    res.status(200).json({
      success: true,
      message: `Member account ${status === 'active' ? 'activated' : 'suspended'}.`,
      member,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllMembers, updateMemberStatus };
