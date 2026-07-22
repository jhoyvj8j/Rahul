import Item from "../models/item.model.js";
import Shop from "../models/shop.model.js";
import uploadOnCloudinary from "../utils/cloudinary.js";

// ======================
// Add Fruit
// ======================
export const addItem = async (req, res) => {
  try {
    const { name, category, price } = req.body;

    let image = "";

    if (req.file) {
      image = await uploadOnCloudinary(req.file.path);
    }

    const shop = await Shop.findOne({ owner: req.userId });

    if (!shop) {
      return res.status(400).json({ message: "Shop not found" });
    }

    const item = await Item.create({
      name,
      category,
      price, // Price Per Kg
      image,
      shop: shop._id,
      availableWeights: [1, 2, 3, 4, 5, 6, 7],
    });

    shop.items.push(item._id);
    await shop.save();

    await shop.populate("owner");
    await shop.populate({
      path: "items",
      options: { sort: { updatedAt: -1 } },
    });

    return res.status(201).json(shop);
  } catch (error) {
    return res.status(500).json({
      message: `Add Item Error : ${error.message}`,
    });
  }
};

// ======================
// Edit Fruit
// ======================
export const editItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { name, category, price } = req.body;

    const updateData = {
      name,
      category,
      price,
    };

    if (req.file) {
      updateData.image = await uploadOnCloudinary(req.file.path);
    }

    const item = await Item.findByIdAndUpdate(
      itemId,
      updateData,
      { new: true }
    );

    if (!item) {
      return res.status(400).json({
        message: "Item not found",
      });
    }

    const shop = await Shop.findOne({
      owner: req.userId,
    }).populate({
      path: "items",
      options: { sort: { updatedAt: -1 } },
    });

    return res.status(200).json(shop);
  } catch (error) {
    return res.status(500).json({
      message: `Edit Item Error : ${error.message}`,
    });
  }
};

// ======================
// Get Item By Id
// ======================
export const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.itemId);

    if (!item) {
      return res.status(400).json({
        message: "Item not found",
      });
    }

    return res.status(200).json(item);
  } catch (error) {
    return res.status(500).json({
      message: `Get Item Error : ${error.message}`,
    });
  }
};

// ======================
// Delete Item
// ======================
export const deleteItem = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.itemId);

    if (!item) {
      return res.status(400).json({
        message: "Item not found",
      });
    }

    const shop = await Shop.findOne({
      owner: req.userId,
    });

    shop.items = shop.items.filter(
      (id) => id.toString() !== item._id.toString()
    );

    await shop.save();

    await shop.populate({
      path: "items",
      options: { sort: { updatedAt: -1 } },
    });

    return res.status(200).json(shop);
  } catch (error) {
    return res.status(500).json({
      message: `Delete Item Error : ${error.message}`,
    });
  }
};

// ======================
// Get Items By City
// ======================
export const getItemByCity = async (req, res) => {
  try {
    const { city } = req.params;

    const shops = await Shop.find({
      city: { $regex: new RegExp(`^${city}$`, "i") },
    });

    const shopIds = shops.map((shop) => shop._id);

    const items = await Item.find({
      shop: { $in: shopIds },
    });

    return res.status(200).json(items);
  } catch (error) {
    return res.status(500).json({
      message: `Get Item By City Error : ${error.message}`,
    });
  }
};

// ======================
// Get Items By Shop
// ======================
export const getItemsByShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.shopId).populate("items");

    if (!shop) {
      return res.status(400).json({
        message: "Shop not found",
      });
    }

    return res.status(200).json({
      shop,
      items: shop.items,
    });
  } catch (error) {
    return res.status(500).json({
      message: `Get Items By Shop Error : ${error.message}`,
    });
  }
};

// ======================
// Search Items
// ======================
export const searchItems = async (req, res) => {
  try {
    const { query, city } = req.query;

    const shops = await Shop.find({
      city: { $regex: new RegExp(`^${city}$`, "i") },
    });

    const shopIds = shops.map((shop) => shop._id);

    const items = await Item.find({
      shop: { $in: shopIds },
      $or: [
        {
          name: { $regex: query, $options: "i" },
        },
        {
          category: { $regex: query, $options: "i" },
        },
      ],
    }).populate("shop", "name image");

    return res.status(200).json(items);
  } catch (error) {
    return res.status(500).json({
      message: `Search Error : ${error.message}`,
    });
  }
};

// ======================
// Rating
// ======================
export const rating = async (req, res) => {
  try {
    const { itemId, rating } = req.body;

    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(400).json({
        message: "Item not found",
      });
    }

    const newCount = item.rating.count + 1;

    item.rating.average =
      (item.rating.average * item.rating.count + rating) /
      newCount;

    item.rating.count = newCount;

    await item.save();

    return res.status(200).json({
      rating: item.rating,
    });
  } catch (error) {
    return res.status(500).json({
      message: `Rating Error : ${error.message}`,
    });
  }
};