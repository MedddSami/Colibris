const mongoose = require("mongoose");

const chiffreSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    valeur: { type: String, required: true },
    label: { type: String, required: true },
    iconName: { type: String, required: true },
    numericValue: { type: Number, required: true },
    suffix: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Chiffre", chiffreSchema);
