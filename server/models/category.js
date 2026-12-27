const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema(
  {
    catId: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    hindiName: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", CategorySchema);
