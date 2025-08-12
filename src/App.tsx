import React, { useState } from "react";
import { useTicket } from "./TicketContext";
import Cart from "./Cart";

// Main App Component
const App: React.FC = () => {
  const {
    selectedDaysWithMeals,
    ageGroup,
    ticketPrices,
    updateDaySelection,
    updateMealType,
    updateFoodType,
    setAgeGroup,
    addToCart,
    message, // Used for displaying all notifications (from context)
    showMessageBox, // Used for triggering all notifications
  } = useTicket();

  // Local state for personal details
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userMobile, setUserMobile] = useState<string>("");

  const daysOptions = [
    "Day 1 (Sep 28)",
    "Day 2 (Sep 29)",
    "Day 3 (Sep 30)",
    "Day 4 (Oct 1)",
    "Day 5 (Oct 2)",
  ];

  // Handles adding to cart, including validation for personal details
  const handleAddToCart = () => {
    // Validation for personal details
    if (!userName.trim() || !userEmail.trim() || !userMobile.trim()) {
      showMessageBox(
        "Please fill in your Name, Email, and Mobile Number.",
        "error"
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
      showMessageBox("Please enter a valid email address.", "error");
      return;
    }
    if (!/^\d{10,}$/.test(userMobile)) {
      showMessageBox(
        "Please enter a valid mobile number (at least 10 digits).",
        "error"
      );
      return;
    }

    // Call the original addToCart function from context
    // This function already handles validation for age group and day/meal selections
    // and displays messages via showMessageBox.
    const success = addToCart();

    // If ticket successfully added, reset personal details fields
    if (success) {
      setUserName("");
      setUserEmail("");
      setUserMobile("");
      // showMessageBox will handle the success message for cart addition from within addToCart
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100 font-sans">
      <div className="bg-white p-6 md:p-10 rounded-xl shadow-2xl w-full max-w-6xl space-y-8">
        <h1 className="text-4xl font-extrabold text-center text-indigo-800 mb-8">
          Durga Puja Registration
        </h1>

        {/* Registration Form Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-indigo-50 p-6 rounded-lg shadow-inner">
            <h2 className="text-2xl font-bold text-indigo-700 mb-6">
              Your Details & Ticket Selection
            </h2>

            {/* Personal Details Section */}
            <div className="mb-6 space-y-4">
              <div>
                <label
                  htmlFor="userName"
                  className="block text-gray-700 text-lg font-semibold mb-2"
                >
                  Full Name:
                </label>
                <input
                  type="text"
                  id="userName"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="userEmail"
                  className="block text-gray-700 text-lg font-semibold mb-2"
                >
                  Email Address:
                </label>
                <input
                  type="email"
                  id="userEmail"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Enter your email"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="userMobile"
                  className="block text-gray-700 text-lg font-semibold mb-2"
                >
                  Mobile Number:
                </label>
                <input
                  type="tel"
                  id="userMobile"
                  value={userMobile}
                  onChange={(e) => setUserMobile(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Enter your mobile number"
                  required
                />
              </div>
            </div>

            {/* Age Group Selection */}
            <div className="mb-6">
              <label className="block text-gray-700 text-lg font-semibold mb-3">
                Age Group:
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="radio"
                  id="age-adult"
                  name="age-group"
                  value="Adult"
                  className="hidden"
                  onChange={(e) => setAgeGroup(e.target.value)}
                  checked={ageGroup === "Adult"}
                />
                <label
                  htmlFor="age-adult"
                  className={`cursor-pointer flex-1 text-center py-3 px-4 rounded-lg border-2 border-blue-300 text-blue-700 font-medium hover:bg-blue-100 transition-all duration-200 ease-in-out
                                        ${
                                          ageGroup === "Adult"
                                            ? "bg-indigo-300 text-white shadow-lg !border-indigo-600"
                                            : ""
                                        }`}
                >
                  Adult
                </label>
                <input
                  type="radio"
                  id="age-child"
                  name="age-group"
                  value="Child"
                  className="hidden"
                  onChange={(e) => setAgeGroup(e.target.value)}
                  checked={ageGroup === "Child"}
                />
                <label
                  htmlFor="age-child"
                  className={`cursor-pointer flex-1 text-center py-3 px-4 rounded-lg border-2 border-blue-300 text-blue-700 font-medium hover:bg-blue-100 transition-all duration-200 ease-in-out
                                        ${
                                          ageGroup === "Child"
                                            ? "bg-indigo-300 text-white shadow-lg !border-indigo-600"
                                            : ""
                                        }`}
                >
                  Children
                </label>
              </div>
            </div>

            {/* Day, Meal & Food Selection */}
            <div className="mb-6">
              <label className="block text-gray-700 text-lg font-semibold mb-3">
                Select Days & Meals:
              </label>
              <div className="space-y-4">
                {daysOptions.map((dayOption, index) => {
                  const isDaySelected = selectedDaysWithMeals.some(
                    (d) => d.day === dayOption
                  );
                  const currentDaySelection = selectedDaysWithMeals.find(
                    (d) => d.day === dayOption
                  );

                  return (
                    <div
                      key={dayOption}
                      className="bg-white p-4 rounded-lg shadow-sm border border-indigo-200"
                    >
                      <div className="flex items-center mb-3">
                        <input
                          type="checkbox"
                          id={`day-checkbox-${index}`}
                          className="hidden"
                          checked={isDaySelected}
                          onChange={(e) =>
                            updateDaySelection(dayOption, e.target.checked)
                          }
                        />
                        <label
                          htmlFor={`day-checkbox-${index}`}
                          className={`cursor-pointer flex-1 py-2 px-3 rounded-md border-2 text-indigo-700 font-medium hover:bg-indigo-100 transition-all duration-200 ease-in-out
                                                        ${
                                                          isDaySelected
                                                            ? "bg-indigo-300 text-white shadow-lg !border-indigo-600"
                                                            : "bg-white border-indigo-300"
                                                        }`}
                        >
                          {dayOption}
                        </label>
                      </div>

                      {isDaySelected && (
                        <div className="pl-4 border-l-2 border-indigo-300">
                          <div className="mb-3">
                            <label className="block text-gray-600 text-md font-medium mb-2">
                              Meal Type:
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {["Full", "Lunch", "Dinner"].map((mealType) => {
                                // Dynamically display price based on age group and meal type
                                let mealPrice = 0;
                                if (ageGroup === "Adult") {
                                  mealPrice =
                                    mealType === "Full"
                                      ? ticketPrices.adultFullMeal
                                      : mealType === "Lunch"
                                      ? ticketPrices.adultLunchMeal
                                      : ticketPrices.adultDinnerMeal;
                                } else if (ageGroup === "Child") {
                                  mealPrice =
                                    mealType === "Full"
                                      ? ticketPrices.childFullMeal
                                      : mealType === "Lunch"
                                      ? ticketPrices.childLunchMeal
                                      : ticketPrices.childDinnerMeal;
                                }
                                return (
                                  <React.Fragment
                                    key={`${dayOption}-${mealType}`}
                                  >
                                    <input
                                      type="radio"
                                      id={`${dayOption}-${mealType}`}
                                      name={`${dayOption}-meal`}
                                      value={mealType}
                                      className="hidden"
                                      checked={
                                        currentDaySelection?.mealType ===
                                        mealType
                                      }
                                      onChange={() =>
                                        updateMealType(
                                          dayOption,
                                          mealType as
                                            | "Full"
                                            | "Lunch"
                                            | "Dinner"
                                        )
                                      }
                                    />
                                    <label
                                      htmlFor={`${dayOption}-${mealType}`}
                                      className={`cursor-pointer py-2 px-4 rounded-full border border-gray-300 text-gray-700 text-sm hover:bg-gray-100 transition-all duration-150 ease-in-out
                                                                                ${
                                                                                  currentDaySelection?.mealType ===
                                                                                  mealType
                                                                                    ? "bg-indigo-300 text-white shadow-md !border-indigo-500"
                                                                                    : ""
                                                                                }`}
                                    >
                                      {mealType} (€{mealPrice.toFixed(2)})
                                    </label>
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <label className="block text-gray-600 text-md font-medium mb-2">
                              Food Preference:
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {["Vegetarian", "Non-Vegetarian"].map(
                                (foodType) => (
                                  <React.Fragment
                                    key={`${dayOption}-${foodType}`}
                                  >
                                    <input
                                      type="radio"
                                      id={`${dayOption}-${foodType}`}
                                      name={`${dayOption}-food`}
                                      value={foodType}
                                      className="hidden"
                                      checked={
                                        currentDaySelection?.foodType ===
                                        foodType
                                      }
                                      onChange={() =>
                                        updateFoodType(
                                          dayOption,
                                          foodType as
                                            | "Vegetarian"
                                            | "Non-Vegetarian"
                                        )
                                      }
                                    />
                                    <label
                                      htmlFor={`${dayOption}-${foodType}`}
                                      className={`cursor-pointer py-2 px-4 rounded-full border border-gray-300 text-gray-700 text-sm hover:bg-gray-100 transition-all duration-150 ease-in-out
                                                                            ${
                                                                              currentDaySelection?.foodType ===
                                                                              foodType
                                                                                ? "bg-indigo-300 text-white shadow-md !border-indigo-500"
                                                                                : ""
                                                                            }`}
                                    >
                                      {foodType}
                                    </label>
                                  </React.Fragment>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-300"
            >
              Add to Cart
            </button>
          </div>

          {/* Ticket Cart Section - Now a separate component */}
          <Cart />
        </div>
      </div>

      {/* Custom Message Box (for all messages now) */}
      <div
        className={`message-box ${message.show ? "show" : ""} ${message.type}`}
      >
        {message.text}
      </div>
    </div>
  );
};

export default App;
