/*const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JWTUser",
      required: true,
    },
    items: [
      {
        article: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Article",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
        },
        points: {
          type: Number,
          required: true,
        },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
    },
    totalPoints: {
      type: Number,
      required: true,
    },
    deliveryOption: {
      type: String,
      enum: ["custom", "collection"],
      required: true,
    },
    deliveryDate: {
      type: Date,
      required: true,
    },
    deliveryFee: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
    userInfo: {
      firstName: String,
      lastName: String,
      email: String,
      phone: String,
      location1: String,
      location2: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);*/
/*const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JWTUser",
      required: true,
    },
    items: [
      {
        article: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Article",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
        },
        points: {
          type: Number,
          required: true,
        },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
    },
    totalPoints: {
      type: Number,
      required: true,
    },
    deliveryOption: {
      type: String,
      enum: ["custom", "collection"],
      required: true,
    },
    deliveryDate: {
      type: Date,
      required: true,
    },
    deliveryFee: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
    paidWithPoints: {
      type: Boolean,
      default: false,
    },
    userInfo: {
      firstName: String,
      lastName: String,
      email: String,
      phone: String,
      location1: String,
      location2: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);*/
/*const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JWTUser",
      required: true,
    },
    items: [
      {
        article: {
          type: mongoose.Schema.Types.ObjectId,
          refPath: "items.modelType",
          required: true,
        },
        modelType: {
          type: String,
          enum: ["Article", "RefillArticle"],
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
        },
        points: {
          type: Number,
          required: true,
        },
        volume: {
          type: String,
          enum: ["1L", "2L", "5L", null],
          default: null,
        },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
    },
    totalPoints: {
      type: Number,
      required: true,
    },
    deliveryOption: {
      type: String,
      enum: ["custom", "collection"],
      required: true,
    },
    deliveryDate: {
      type: Date,
      required: true,
    },
    deliveryFee: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
    paidWithPoints: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      enum: ["shop", "refill"],
      required: true,
    },
    userInfo: {
      firstName: String,
      lastName: String,
      email: String,
      phone: String,
      location1: String,
      location2: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);*/
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JWTUser",
    required: true,
  },
  items: [
    {
      article: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "items.modelType",
        required: true,
      },
      modelType: {
        type: String,
        enum: ["Article", "RefillArticle"],
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
      },
      price: {
        type: Number,
        required: true,
      },
      points: {
        type: Number,
        default: 0,
      },
      volume: {
        type: String,
        default: null,
      },
    },
  ],
  totalPrice: {
    type: Number,
    required: true,
  },
  totalPoints: {
    type: Number,
    required: true,
  },
  deliveryOption: {
    type: String,
    required: true,
  },
  deliveryDate: {
    type: Date,
    required: true,
  },
  deliveryFee: {
    type: Number,
    default: 0,
  },
  paidWithPoints: {
    type: Boolean,
    default: false,
  },
  pointsUsed: {
    type: Number,
    default: 0,
  },
  paymentMethod: {
    type: String,
    enum: ["money", "points", "hybrid"],
    default: "money",
  },
  type: {
    type: String,
    enum: ["shop", "refill"],
    required: true,
  },
  userInfo: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    number: { type: String, required: true },
    location: { type: String, required: true },
    location2: { type: String, default: "none" },
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled"],
    default: "pending",
  },
});

module.exports = mongoose.model("Order", orderSchema);
