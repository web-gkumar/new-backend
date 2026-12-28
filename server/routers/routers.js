const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const googleAuth = require("../middlewares/googleAuth");
const { googleLogin, getGoogleProfile, updateProfile } = require("../controllers/googleAuthController");
const orderCtrl  = require("../controllers/orderController");
const chatCtrl = require("../controllers/chatController");
const upload = require("../config/multer");

/* Google Login & Profile */
router.post("/google-login", googleLogin);
router.get("/profile", googleAuth, getGoogleProfile);
router.put("/update-profile", authMiddleware, updateProfile);

/* Catalog (Categories + Master Products) */
router.get("/catalog", orderCtrl.getCatalogData);

/* Orders / Listings */
router.get("/orders", orderCtrl.getAllOrders);
router.get("/my-orders", authMiddleware, orderCtrl.getMyOrders);
router.post("/orders", authMiddleware, upload.array("files", 5), orderCtrl.createOrder);
router.put("/orders/:id", authMiddleware, upload.array("files", 5), orderCtrl.updateOrder);
router.delete("/orders/:id", authMiddleware, orderCtrl.deleteOrder);

/* Chat Routes */
router.post("/chat/send", authMiddleware, chatCtrl.sendMessage);
router.get("/chat/list", authMiddleware, chatCtrl.getChatList);
router.get("/chat/:otherUserId", authMiddleware, chatCtrl.getConversation);

module.exports = router;
