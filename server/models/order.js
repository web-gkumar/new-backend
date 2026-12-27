const mongoose = require("mongoose");

const FileSchema = new mongoose.Schema({ url: String, type: String});

const OrderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "GoogleUser", required: true },
    userName: { type: String, required: true },
    mobile: { type: String },
    catId: { type: Number, required: true },
    prodId: { type: Number, required: true },
    productName: { type: String, required: true },
    hindiName: { type: String },
    productImage: { type: String },
    purpose: { type: String, enum: ["buy", "sell"], default: "sell" },
    price: { type: Number, required: true },
    unit: { type: String, default: "kg" },
    quantity: { type: String },
    location: { type: String },
    pincode: { type: String },
    deliveryDate: { type: Date },
    files: [FileSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", OrderSchema);
