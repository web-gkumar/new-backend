const User = require("../models/user");


/* Get Profile */
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password -resetPasswordToken -resetPasswordExpires -__v");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found"});
    }
    return res.status(200).json({success:true, user});
  } catch (err) {
    return res.status(500).json({success: false, message: "Profile fetch failed" });
  }
};



/* Update Profile */
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.id;
    delete updateData.__v;
    delete updateData.password;
    delete updateData.googleId;
    delete updateData.email;
    delete updateData.authProvider;
    delete updateData.role;

    const updatedUser = await User.findByIdAndUpdate(userId, { $set: updateData },
      {new: true, runValidators: true, strict: true}).select("-password -resetPasswordToken -resetPasswordExpires -__v");

    if (!updatedUser) {
      return res.status(404).json({success: false,message: "User not found"});
    }
    return res.status(200).json({success: true,message: "Profile updated successfully",user: updatedUser});
  } catch (err) {
    console.error("Update Profile Error:", err);
    return res.status(500).json({success: false, message: "Profile update failed", error: err.message});
  }
};
