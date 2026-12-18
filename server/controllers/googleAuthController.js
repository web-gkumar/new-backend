
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const GoogleUser = require("../models/google-user");
const googleClient = new OAuth2Client();

// ================= GOOGLE LOGIN =================
exports.googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;
    // 1. Validate token
    if (!idToken) {return res.status(400).json({success: false, message: "Google ID Token is required"});}
    // 2. Verify Google token
    const ticket = await googleClient.verifyIdToken({idToken, audience: [ process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_ANDROID_CLIENT_ID].filter(Boolean)});
    // 3. Get Google profile
    const payload = ticket.getPayload();
    const googleId = payload.sub;
    const name = payload.name;
    const email = payload.email?.toLowerCase();
    const profileImage = payload.picture || "";
    // 4. Verify email
    if (!email || !payload.email_verified) {return res.status(401).json({ success: false, message: "Google email is not verified"});}
    // 5. Find Google user
    let user = await GoogleUser.findOne({googleId});
    // 6. Check email if Google ID not found
    if (!user) {
      const existingEmail = await GoogleUser.findOne({ email });
      if (existingEmail) {
        return res.status(409).json({success: false, message: "This email is already linked to another Google account"});
      }
      // 7. Create new Google user
      user = await GoogleUser.create({ googleId, name, email, profileImage, authProvider: "google"});
    }

    // 8. Generate JWT
    const token = jwt.sign(
      { userId: user._id, googleId: user.googleId, email: user.email, authProvider: "google"},
        process.env.JWT_SECRET,
      { expiresIn: "5d"}
    );

    // 9. Safe user response
    const userData = user.toObject();
    delete userData.__v;
    // 10. Send response
    return res.status(200).json({success: true, message: "Google login successful", token, user: userData});
  } catch (error) {
    console.error("Google Login Error:", error.message);
    return res.status(401).json({success: false, message: "Google authentication failed"});
  }
};


// ================= GET GOOGLE PROFILE =================
exports.getGoogleProfile = async (req, res) => {
  try {
    const user = await GoogleUser.findById( req.user.userId).select("-__v");
    if (!user) {
      return res.status(404).json({ success: false, message: "Google user not found"});
    }
    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/* Update Google Profile */
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const updateData = { ...req.body };
    const protectedFields = ["_id", "id", "__v", "password", "googleId", "email", "authProvider"];
    protectedFields.forEach(field => {delete updateData[field];});

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({success: false, message: "No profile fields provided"});
    }

    const updatedUser = await GoogleUser.findByIdAndUpdate( userId,
      { $set: updateData },
      { new: true, runValidators: true, strict: true} ).select("-__v");

    if (!updatedUser) {
      return res.status(404).json({success: false, message: "Google user not found"});
    }
    return res.status(200).json({success: true, message: "Profile updated successfully",user: updatedUser});

  } catch (err) { console.error("Update Profile Error:", err);
    return res.status(500).json({ success: false, message: "Profile update failed", error: err.message});
  }
};

