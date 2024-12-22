const Transaction = require("../models/Transaction");
const Cart = require("../models/Cart");

// Checkout and create a transaction
exports.checkout = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({
      user: userId,
    }).populate("items.article");

    if (!cart) {
      return res.status(404).send({ message: "Cart not found" });
    }

    // Decrement the quantity of the article in the inventory
    for (let item of cart.items) {
      const article = item.article;
      const newQuantity = article.quantite - item.quantity;
      //console.log(newQuantity);

      // Update the article's quantity in the inventory
      if (newQuantity < 0) {
        return res
          .status(400)
          .send({ message: `Not enough stock for article: ${article.name}` });
      }

      article.quantite = newQuantity;
      await article.save();
    }

    // Create a new transaction
    const transaction = new Transaction({
      user: cart.user,
      items: cart.items,
      totalPrice: cart.totalPrice,
      status: "completed",
      createdAt: new Date(),
    });

    // Save the transaction
    await transaction.save();

    // Remove the cart from the database after the transaction is complete
    await Cart.findByIdAndDelete(cart._id);

    res.status(200).send({
      message:
        "Checkout successful. Transaction created and inventory updated.",
      transaction,
    });
  } catch (error) {
    console.error("Error during checkout:", error);
    res.status(500).send({ message: "Error during checkout", error });
  }
};

// Get all transactions for a specific user
exports.getAllTransactionsForUser = async (req, res) => {
  try {
    const userId = req.user.id;

    const transactions = await Transaction.find({ user: userId })
      .populate("user", "name email")
      .populate("items.article");

    if (transactions.length === 0) {
      return res
        .status(404)
        .send({ message: "No transactions found for this user" });
    }

    res.status(200).send(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).send({ message: "Error fetching transactions", error });
  }
};

exports.getTransactionById = async (req, res) => {
  try {
    const userId = req.user.id;
    const transaction = await Transaction.findById(id)
      .populate("user", "name email")
      .populate("items.article");

    if (!transaction) {
      return res.status(404).send({ message: "Transaction not found" });
    }

    res.status(200).send(transaction);
  } catch (error) {
    console.error("Error fetching transaction:", error);
    res.status(500).send({ message: "Error fetching transaction", error });
  }
};

// Get all transactions for all users
exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("user", "name email")
      .populate("items.article");

    if (transactions.length === 0) {
      return res.status(404).send({ message: "No transactions found" });
    }

    res.status(200).send(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).send({ message: "Error fetching transactions", error });
  }
};
