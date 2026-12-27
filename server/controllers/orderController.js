const Order = require("../models/order");
const Category = require("../models/category");
const MasterProduct = require("../models/masterProduct");

// 1. Catalog लाना (Categories + Master Products)
exports.getCatalogData = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ catId: 1 });
    const products = await MasterProduct.find().sort({ prodId: 1 });
    return res.status(200).json({ success: true, categories, products });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 2. नया Buy/Sell रेट जोड़ना
exports.createOrder = async (req, res) => {
  try {
    const files = (req.files || []).map(file => ({url: `/uploads/${file.filename}`, type: file.mimetype.startsWith("image") ? "image" : "video"}));
    const order = new Order({...req.body, userId: req.user.userId, files});
    await order.save();
    return res.status(201).json({ success: true, message: "Order saved successfully", data: order });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 3. सभी यूज़र्स के रेट लाना (Location, prodId, या catId से फ़िल्टर के साथ)
exports.getAllOrders = async (req, res) => {
  try {
    const { prodId, catId, location } = req.query;
    let filter = {};

    if (prodId) filter.prodId = Number(prodId);
    if (catId) filter.catId = Number(catId);
    if (location && location.trim() !== "") {
      filter.$or = [
        { location: { $regex: location.trim(), $options: "i" } },
        { pincode: location.trim() }
      ];
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: orders });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 4. सिर्फ अपनी (Logged-in User) Listings लाना
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: orders });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 5. अपडेट करना
exports.updateOrder = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.files && req.files.length > 0) {
      updateData.files = req.files.map(file => ({
        url: `/uploads/${file.filename}`,
        type: file.mimetype.startsWith("image") ? "image" : "video"
      }));
    }
    const updatedOrder = await Order.findByIdAndUpdate(req.params.id, updateData, { new: true });
    return res.status(200).json({ success: true, message: "Order updated successfully", data: updatedOrder });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 6. डिलीट करना
exports.deleteOrder = async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: "Order deleted successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
