import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      required: true,
    },

    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
    },

    category: {
      type: String,
      enum: [
        "Apple",
        "Banana",
        "Mango",
        "Orange",
        "Grapes",
        "Pineapple",
        "Watermelon",
        "Papaya",
        "Pomegranate",
        "Guava",
        "Kiwi",
        "Others",
      ],
      required: true,
    },

    // Price Per Kg
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Available Weight Options
    availableWeights: {
      type: [Number],
      default: [1, 2, 3, 4, 5, 6, 7],
    },

    rating: {
      average: {
        type: Number,
        default: 0,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
  },
  { timestamps: true }
);

const Item = mongoose.model("Item", itemSchema);

export default Item;