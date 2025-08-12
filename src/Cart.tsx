import React from "react";
import { useTicket } from "./TicketContext"; // Import useTicket hook

const Cart: React.FC = () => {
  const {
    cartItems,
    removeItem,
    incrementItemQuantity,
    decrementItemQuantity,
    lastAddedItemId,
  } = useTicket();

  // Calculate total amount from cart items
  const totalAmount = cartItems.reduce((sum, item) => sum + item.itemTotal, 0);

  return (
    <div className="bg-gray-50 p-6 rounded-lg shadow-inner">
      <h2 className="text-2xl font-bold text-gray-700 mb-6 flex justify-between items-center">
        Your Ticket Cart
        <span className="text-xl text-gray-500 font-normal">
          ({cartItems.length} unique items)
        </span>
      </h2>

      {cartItems.length === 0 ? (
        <p className="text-center text-gray-500 text-lg py-4">
          Your cart is empty.
        </p>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className={`flex items-start justify-between p-4 rounded-lg shadow-sm border border-gray-200 ${
                item.id === lastAddedItemId
                  ? "bg-yellow-100 animate-pulse"
                  : "bg-white"
              }`}
            >
              <div className="flex-1 mr-4">
                <p className="font-semibold text-gray-800 text-lg mb-1">
                  {item.ageGroup} Ticket
                </p>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-0.5">
                  {item.selections.map((s, idx) => (
                    <li key={idx}>
                      {s.day}: {s.mealType} ({s.foodType})
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-gray-500 mt-2">
                  Price per combo: €{item.unitPrice.toFixed(2)}
                </p>
              </div>
              <div className="flex flex-col items-end space-y-2">
                {/* Quantity controls */}
                <div className="flex items-center space-x-2 bg-gray-100 rounded-md p-1">
                  <button
                    onClick={() => decrementItemQuantity(item.id)}
                    className="bg-gray-200 text-gray-700 w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                    aria-label="Decrement quantity"
                  >
                    -
                  </button>
                  <span className="font-semibold text-lg text-gray-800">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => incrementItemQuantity(item.id)}
                    className="bg-gray-200 text-gray-700 w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                    aria-label="Increment quantity"
                  >
                    +
                  </button>
                </div>
                <span className="font-bold text-lg text-indigo-700">
                  €{item.itemTotal.toFixed(2)}
                </span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-300"
                  aria-label="Remove item"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 011-1h4a1 1 0 110 2H8a1 1 0 01-1-1zm2 3a1 1 0 00-1 1v3a1 1 0 102 0v-3a1 1 0 00-1-1zm3 0a1 1 0 00-1 1v3a1 1 0 102 0v-3a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cart Total */}
      <div className="mt-6 pt-4 border-t-2 border-gray-200 flex justify-between items-center text-2xl font-bold text-gray-800">
        <span>Total:</span>
        <span>€{totalAmount.toFixed(2)}</span>
      </div>

      {/* Checkout Button (optional, can be expanded) */}
      <button className="mt-6 w-full bg-green-600 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-green-700 transition-colors duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-300">
        Sumbit
      </button>
    </div>
  );
};

export default Cart;
