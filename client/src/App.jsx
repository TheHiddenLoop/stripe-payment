import { useState } from "react";
import axios from "axios";

const App = () => {
  const [products, setProducts] = useState([
    { name: "Demo Product A", price: 500, quantity: 1 },
    { name: "Demo Product B", price: 300, quantity: 2 },
  ]);

  const [loading, setLoading] = useState(false);

  const subtotal = products.reduce(
    (acc, p) => acc + p.price * p.quantity,
    0
  );

  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + tax;

  const handleCheckout = async () => {
    setLoading(true);

    const payload = {
      products,
      subtotal,
      tax,
      total,
    };

    try {
      if (!payload) return;

      const response = await axios.post("http://localhost:3000/payment", {
        products
      });

      const { url } = response.data;

      if (url) {
        window.location.href = url;
      } else {
        alert("Failed to start checkout.");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      alert("Something went wrong.");
    }
    setTimeout(() => {
      setLoading(false);
      console.log("✅ Checkout flow finished (demo)");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 space-y-6">

        <h1 className="text-2xl font-bold text-gray-800">
          Stripe Demo Checkout
        </h1>

        <div className="space-y-4">
          {products.map((product, index) => (
            <div
              key={index}
              className="flex justify-between items-center border p-3 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-700">
                  {product.name}
                </p>
                <p className="text-sm text-gray-500">
                  ₹{product.price} × {product.quantity}
                </p>
              </div>

              <p className="font-semibold">
                ₹{product.price * product.quantity}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t pt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (8%)</span>
            <span>₹{tax}</span>
          </div>
          <div className="flex justify-between font-semibold text-base">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
        </div>

        <button
          onClick={handleCheckout}
          disabled={loading}
          className={`w-full py-3 rounded-lg font-medium text-white transition
            ${loading ? "bg-gray-400" : "bg-indigo-600 hover:bg-indigo-700"}`}
        >
          {loading ? "Processing..." : "Checkout"}
        </button>

      </div>
    </div>
  );
};

export default App;
