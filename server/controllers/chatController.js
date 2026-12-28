const Message = require("../models/message");
const mongoose = require("mongoose");

// 1. नया मैसेज सेव करना
exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, receiverName, productName, text } = req.body;
    const senderId = req.user.userId;
    if (!receiverId || !text) {
      return res.status(400).json({ success: false, message: "Receiver and text are required" });
    }

    const msg = await Message.create({
      senderId,
      senderName: req.body.senderName || "AgroMart User",
      receiverId,
      receiverName: receiverName || "User",
      productName: productName || "",
      text
    });

    return res.status(201).json({ success: true, data: msg });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
}
};

// 2. दो यूज़र्स के बीच के सारे मैसेज लाना
exports.getConversation = async (req, res) => {
  try {
    const myId = req.user.userId;
    const otherUserId = req.params.otherUserId;
    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: myId }
      ]
    }).sort({ createdAt: 1 }); // पुराने से नए क्रम में

    return res.status(200).json({ success: true, data: messages });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 3. मेरी पूरी Chat List (Inbox) लाना
exports.getChatList = async (req, res) => {
  try {
    const myId = new mongoose.Types.ObjectId(req.user.userId);
    const messages = await Message.find({
      $or: [{ senderId: myId }, { receiverId: myId }]
    }).sort({ createdAt: -1 });

    // हर यूज़र के साथ सिर्फ आखिरी मैसेज निकालें
    const chatMap = new Map();
    messages.forEach((msg) => {
      const isMeSender = msg.senderId.toString() === myId.toString();
      const partnerId = isMeSender ? msg.receiverId.toString() : msg.senderId.toString();
      const partnerName = isMeSender ? msg.receiverName : msg.senderName;

      if (!chatMap.has(partnerId)) {
        chatMap.set(partnerId, {
          partnerId,
          partnerName,
          productName: msg.productName,
          lastMessage: msg.text,
          time: msg.createdAt
        });
      }
    });

    return res.status(200).json({ success: true, data: Array.from(chatMap.values()) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
