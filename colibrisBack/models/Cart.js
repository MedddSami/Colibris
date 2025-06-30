/*const mongoose = require("mongoose");

// Cart item schema
const cartItemSchema = new mongoose.Schema({
  article: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Article",
    required: true,
  },
  quantity: { type: Number, required: true },
});

// Cart schema
const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JWTUser",
    required: true,
  },
  items: [cartItemSchema],

  totalPrice: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

cartSchema.pre("save", async function (next) {
  // Check if items have been modified

  console.log("Items modified. Recalculating total price...");

  // Populate the article field to get the price
  await this.populate("items.article");

  // Calculate the total price
  this.totalPrice = this.items.reduce((sum, item) => {
    if (!item.article.prix) {
      throw new Error("Article price is missing");
    }
    return sum + item.article.prix * item.quantity;
  }, 0);

  console.log(`Total price updated to: ${this.totalPrice}`);
  next();
});

const Cart = mongoose.model("Cart", cartSchema);

module.exports = Cart;
*/

const mongoose = require("mongoose");

// Cart item schema
const cartItemSchema = new mongoose.Schema({
  article: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Article",
    required: true,
  },
  quantity: { type: Number, required: true, min: 1 },
});

// Cart schema
const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JWTUser",
    required: true,
  },
  items: [cartItemSchema],
  totalPrice: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

cartSchema.pre("save", async function (next) {
  try {
    // Populate the article field to get the price
    await this.populate("items.article");

    // Filter out items with null articles (invalid references)
    this.items = this.items.filter((item) => item.article !== null);

    // Calculate the total price
    this.totalPrice = this.items.reduce((sum, item) => {
      if (!item.article || !item.article.prix) {
        throw new Error(
          `Invalid article data for item: ${item.article?._id || "unknown"}`
        );
      }
      return sum + item.article.prix * item.quantity;
    }, 0);

    console.log(`Total price updated to: ${this.totalPrice}`);
    next();
  } catch (error) {
    console.error("Error in cart pre-save middleware:", error);
    next(error);
  }
});

const Cart = mongoose.model("Cart", cartSchema);

module.exports = Cart;
