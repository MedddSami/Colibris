const mongoose = require("mongoose");

const refillArticleSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  volume: {
    type: String,
    enum: ["1L", "2L", "5L"],
  },
  description: { type: String, required: true },
  prix: { type: Number, required: true },
  points: { type: Number, required: true },
  photo: { type: String, required: false },
  stock: { type: Number, required: false, default: 0 },
  CO2_refill: { type: Number, required: true },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "Category is required"],
  },
});

const RefillArticle = mongoose.model("RefillArticle", refillArticleSchema);

module.exports = RefillArticle;
