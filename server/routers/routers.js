const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const googleAuth = require("../middlewares/googleAuth");
const { googleLogin, getGoogleProfile, updateProfile } = require("../controllers/googleAuthController");
const orderCtrl  = require("../controllers/orderController");
const upload = require("../config/multer");


/* Google Login */
router.post("/google-login", googleLogin);
router.get("/profile", googleAuth, getGoogleProfile);
router.put("/update-profile", authMiddleware, updateProfile);

/* Orders */
router.get("/orders", orderCtrl.getOrdersByUser);
router.post("/orders", upload.array("files", 5), orderCtrl.createOrder);
router.put("/orders/:id", upload.array("files"), orderCtrl.updateOrder);
router.delete("/orders/:id", orderCtrl.deleteOrder);


module.exports = router;
