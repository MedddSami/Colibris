const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  quantite: { type: Number, required: true },
  description: { type: String, required: true },
  prix: { type: Number, required: true },
  points: { type: Number, required: true },
  photo: { type: String, required: true },
});

const Article = mongoose.model("Article", articleSchema);

module.exports = Article;
