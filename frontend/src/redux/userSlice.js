import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",

  initialState: {
    userData: null,
    currentCity: null,
    currentState: null,
    currentAddress: null,
    shopInMyCity: null,
    itemsInMyCity: null,

    cartItems: [],
    totalAmount: 0,

    myOrders: [],
    searchItems: null,
  },

  reducers: {

    setUserData: (state, action) => {
      state.userData = action.payload;
    },

    setCurrentCity: (state, action) => {
      state.currentCity = action.payload;
    },

    setCurrentState: (state, action) => {
      state.currentState = action.payload;
    },

    setCurrentAddress: (state, action) => {
      state.currentAddress = action.payload;
    },

    setShopsInMyCity: (state, action) => {
      state.shopInMyCity = action.payload;
    },

    setItemsInMyCity: (state, action) => {
      state.itemsInMyCity = action.payload;
    },

    addToCart: (state, action) => {

  const item = action.payload;

  const exist = state.cartItems.find(
    (i) => i.id === item.id
  );

  if (exist) {

    // Quantity Update
    exist.quantity = exist.quantity + item.quantity;

    // Latest Price Per Kg
    exist.pricePerKg = Number(item.pricePerKg);

    // Total Price
    exist.price = exist.quantity * exist.pricePerKg;

  } else {

    state.cartItems.push({
      id: item.id,
      name: item.name,
      image: item.image,
      shop: item.shop,
      foodType: item.foodType,

      quantity: Number(item.quantity),

      pricePerKg: Number(item.pricePerKg),

      price:
        Number(item.pricePerKg) *
        Number(item.quantity),
    });

  }

  state.totalAmount = state.cartItems.reduce(
    (total, item) => total + item.price,
    0
  );

},
    // ==========================
    // UPDATE KG
    // ==========================
    updateQuantity: (state, action) => {

  const { id, quantity } = action.payload;

  const item = state.cartItems.find(
    (i) => i.id === id
  );

  if (item) {

    item.quantity = Number(quantity);

    item.price =
      Number(item.pricePerKg) *
      Number(quantity);

  }

  state.totalAmount = state.cartItems.reduce(
    (total, item) => total + item.price,
    0
  );

},

    // ==========================
    // REMOVE ITEM
    // ==========================
    removeCartItem: (state, action) => {

      state.cartItems =
        state.cartItems.filter(
          (i) => i.id !== action.payload
        );

      state.totalAmount = state.cartItems.reduce(
        (total, item) => total + item.price,
        0
      );

    },

    setMyOrders: (state, action) => {
      state.myOrders = action.payload;
    },

    addMyOrder: (state, action) => {
      state.myOrders = [
        action.payload,
        ...state.myOrders,
      ];
    },

    updateOrderStatus: (state, action) => {

      const { orderId, shopId, status } =
        action.payload;

      const order = state.myOrders.find(
        (o) => o._id === orderId
      );

      if (
        order &&
        order.shopOrders?.shop?._id === shopId
      ) {
        order.shopOrders.status = status;
      }

    },

    updateRealtimeOrderStatus: (
      state,
      action
    ) => {

      const { orderId, shopId, status } =
        action.payload;

      const order = state.myOrders.find(
        (o) => o._id === orderId
      );

      const shopOrder =
        order?.shopOrders?.find(
          (so) => so.shop._id === shopId
        );

      if (shopOrder) {
        shopOrder.status = status;
      }

    },

    setSearchItems: (state, action) => {
      state.searchItems = action.payload;
    },

    setTotalAmount: (state, action) => {
      state.totalAmount = action.payload;
    },

  },

});

export const {
  setUserData,
  setCurrentCity,
  setCurrentState,
  setCurrentAddress,
  setShopsInMyCity,
  setItemsInMyCity,
  addToCart,
  updateQuantity,
  removeCartItem,
  setMyOrders,
  addMyOrder,
  updateOrderStatus,
  updateRealtimeOrderStatus,
  setSearchItems,
  setTotalAmount,
} = userSlice.actions;

export default userSlice.reducer;