const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  quantite: { type: Number, required: true },
  description: { type: String, required: true },
  prix: { type: Number, required: true },
  points: { type: Number, required: true },
  photo: { type: String, required: true },
  stock: { type: Number, required: false, default: 0 },
  CO2: { type: Number, required: false, default: 0 },
  category: {
    default: "autre",
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "Category is required"],
  },
});

const Article = mongoose.model("Article", articleSchema);

module.exports = Article;
