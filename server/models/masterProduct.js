const mongoose = require("mongoose");

const MasterProductSchema = new mongoose.Schema(
  {
    prodId: { type: Number, required: true, unique: true },
    catId: { type: Number, required: true },
    name: { type: String, required: true, trim: true },
    hindiName: { type: String, required: true, trim: true },
    image: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("MasterProduct", MasterProductSchema, "masterproducts");
