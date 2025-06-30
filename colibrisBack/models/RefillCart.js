/*const mongoose = require("mongoose");

const refillCartItemSchema = new mongoose.Schema({
  article: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "RefillArticle",
    required: true,
  },
  quantity: { type: Number, required: true },
});

const refillCartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JWTUser",
    required: true,
  },
  items: [refillCartItemSchema],
  totalPrice: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

refillCartSchema.pre("save", async function (next) {
  console.log("Items modified. Recalculating total price...");
  await this.populate("items.article");
  this.totalPrice = this.items.reduce((sum, item) => {
    if (!item.article.prix) {
      throw new Error("Refill article price is missing");
    }
    return sum + item.article.prix * item.quantity;
  }, 0);
  console.log(`Total price updated to: ${this.totalPrice}`);
  next();
});

const RefillCart = mongoose.model("RefillCart", refillCartSchema);

module.exports = RefillCart;*/
const mongoose = require("mongoose");

const RefillCartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  items: [
    {
      article: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RefillArticle",
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
      },
      volume: {
        type: String,
        required: true,
        enum: ["1L", "2L", "5L"],
      },
      price: {
        type: Number,
        required: true,
      },
    },
  ],
});

module.exports = mongoose.model("RefillCart", RefillCartSchema);
