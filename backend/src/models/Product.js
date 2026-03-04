const mongoose = require("mongoose");

// ============================================
// THE SCHEMA — Our "form" that defines a product
// ============================================

const productSchema = new mongoose.Schema(
  {
    // ---- Basic Product Info ----

    // The product name (e.g., "Amazon $100 Gift Card")
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true, // removes extra spaces: "  Hello  " becomes "Hello"
    },

    // A description of the product
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },

    // What kind of product is this?
    // Right now we only have COUPON, but the task says
    // "should be designed to allow adding additional product types in the future"
    // So we use an enum that can be extended later (e.g., 'COUPON', 'TICKET', 'SUBSCRIPTION')
    type: {
      type: String,
      enum: ["COUPON"],
      default: "COUPON",
    },

    // URL to the product image
    image_url: {
      type: String,
      required: [true, "Image URL is required"],
    },

    // ---- Pricing Fields (Admin sets these) ----

    // What the admin PAID for this coupon (e.g., 80)
    cost_price: {
      type: Number,
      required: [true, "Cost price is required"],
      min: [0, "Cost price cannot be negative"],
    },

    // How much profit margin the admin wants (e.g., 25 means 25%)
    margin_percentage: {
      type: Number,
      required: [true, "Margin percentage is required"],
      min: [0, "Margin percentage cannot be negative"],
    },

    // The MINIMUM price we'll sell this for
    // This is CALCULATED, not set manually
    // Formula: cost_price × (1 + margin_percentage / 100)
    // Example: 80 × (1 + 25/100) = 80 × 1.25 = 100
    minimum_sell_price: {
      type: Number,
    },

    // Has this coupon been sold already?
    is_sold: {
      type: Boolean,
      default: false, // New coupons start as unsold
    },

    // ---- Coupon Value (The Secret Code) ----

    // What format is the secret value? A text string or an image?
    value_type: {
      type: String,
      enum: ["STRING", "IMAGE"],
      required: [true, "Value type is required"],
    },

    // The actual secret value (e.g., "ABCD-1234" or a URL to a QR image)
    // This is what the customer gets AFTER paying
    value: {
      type: String,
      required: [true, "Coupon value is required"],
    },
  },
  {
    // This option automatically adds "createdAt" and "updatedAt" fields
    // So we don't have to manage them ourselves
    timestamps: true,
  },
);

// ============================================
// PRE-SAVE HOOK — Runs BEFORE every save
// ============================================
// This is like a "quality check" that happens automatically
// every time someone tries to save a product to the database.
//
// It calculates the minimum_sell_price so that:
// 1. The admin never has to calculate it manually
// 2. It's ALWAYS correct and up-to-date
// 3. It can't be faked by external input

productSchema.pre("save", function () {
  // 'this' refers to the product being saved
  this.minimum_sell_price =
    this.cost_price * (1 + this.margin_percentage / 100);
});

// ============================================
// PRE-FINDONEANDUPDATE HOOK — Runs BEFORE updates
// ============================================
// When we UPDATE a product (e.g., admin changes cost_price),
// we need to recalculate minimum_sell_price too.
// Without this, updating cost_price would leave minimum_sell_price outdated.

productSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();

  // Only recalculate if pricing fields are being changed
  // We need BOTH values to calculate, so we check if either is in the update
  const costPrice = update.cost_price;
  const marginPercentage = update.margin_percentage;

  // If either pricing field is being updated, we need to recalculate
  if (costPrice !== undefined || marginPercentage !== undefined) {
    // We might only be updating ONE field, so we need to handle that
    // This will be handled properly in the service layer where we
    // ensure both values are available for the calculation
    if (costPrice !== undefined && marginPercentage !== undefined) {
      update.minimum_sell_price = costPrice * (1 + marginPercentage / 100);
    }
  }
});

// ============================================
// CREATE THE MODEL — Turn the schema into a usable "factory"
// ============================================
// mongoose.model('Product', productSchema) means:
// "Create a 'Product' factory that produces documents following this schema"
// It also creates a 'products' collection in MongoDB

const Product = mongoose.model("Product", productSchema);

// Export it so other files can use it
module.exports = Product;
