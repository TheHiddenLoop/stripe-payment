import express from "express";
import dotenv from "dotenv";
import Stripe from "stripe";
import cors from "cors";

dotenv.config();
const app = express();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: false
}))

app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  (req, res) => {
    let event;

    try {
      const sig = req.headers["stripe-signature"];
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error("Webhook signature error:", err.message);
      return res.status(400).send("Invalid signature");
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      if (session.metadata?.products) {
        const products = JSON.parse(session.metadata.products);
        console.log("DEMO PRODUCTS FROM METADATA:", products);
      } else {
        console.log("No products metadata found");
      }
    }
    res.json({ received: true });
  }
);


app.use(express.json());

app.post("/payment", async (req, res) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: "Invalid products" });
    }

    const subtotal = products.reduce((acc, item) => {
      if (!item.name || typeof item.price !== "number" || typeof item.quantity !== "number") {
        throw new Error("Invalid product structure");
      }
      return acc + item.price * item.quantity;
    }, 0);

    const tax = Math.round(subtotal * 0.08);

    const items = products.map(item => ({
      price_data: {
        currency: "inr",
        product_data: { name: item.name },
        unit_amount: item.price * 100,
      },
      quantity: item.quantity,
    }));

    items.push({
      price_data: {
        currency: "inr",
        product_data: { name: "Tax (8%)" },
        unit_amount: tax * 100,
      },
      quantity: 1,
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: items,
      metadata: {
        products: JSON.stringify(
          products.map(p => ({
            name: p.name,
            qty: p.quantity,
            price: p.price
          }))
        ),
        demo: "true",
      },
      success_url: `${process.env.FRONTEND_URL}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("Error in payment:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.listen(3000, () => {
    console.log(`Server is running at: http://localhost:3000`);
})