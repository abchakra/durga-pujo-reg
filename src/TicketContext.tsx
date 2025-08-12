import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
  useContext,
} from "react";

// --- Type Definitions ---
interface SelectedDayMeal {
  day: string; // e.g., "Day 1 (Oct 10)"
  mealType: "Full" | "Lunch" | "Dinner" | "";
  foodType: "Vegetarian" | "Non-Vegetarian" | "";
}

export interface CartItem {
  id: number;
  selections: SelectedDayMeal[]; // Array of selected day/meal/food configurations
  ageGroup: string;
  itemTotal: number;
  quantity: number; // Added quantity property
  unitPrice: number; // Price for one unit of this specific ticket type
}

interface TicketPrices {
  adultFullMeal: number;
  adultLunchMeal: number;
  adultDinnerMeal: number;
  childFullMeal: number;
  childLunchMeal: number;
  childDinnerMeal: number;
  vegFood: number;
  nonVegFood: number;
}

interface TicketContextType {
  selectedDaysWithMeals: SelectedDayMeal[];
  ageGroup: string;
  cartItems: CartItem[];
  ticketPrices: TicketPrices;
  updateDaySelection: (day: string, checked: boolean) => void;
  updateMealType: (
    day: string,
    mealType: "Full" | "Lunch" | "Dinner" | ""
  ) => void;
  updateFoodType: (
    day: string,
    foodType: "Vegetarian" | "Non-Vegetarian" | ""
  ) => void;
  setAgeGroup: (age: string) => void;
  addToCart: () => boolean; // Returns true if added successfully, false otherwise
  removeItem: (id: number) => void;
  incrementItemQuantity: (id: number) => void; // Added increment function
  decrementItemQuantity: (id: number) => void; // Added decrement function
  lastAddedItemId: number | null;
  message: { text: string; type: "success" | "error" | ""; show: boolean };
  showMessageBox: (text: string, type: "success" | "error") => void;
}

// --- Context Creation ---
export const TicketContext = createContext<TicketContextType | undefined>(
  undefined
);

// --- Custom Hook to consume the context ---
export const useTicket = () => {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error("useTicket must be used within a TicketProvider");
  }
  return context;
};

// --- Provider Component ---
interface TicketProviderProps {
  children: ReactNode;
}

export const TicketProvider: React.FC<TicketProviderProps> = ({ children }) => {
  const [selectedDaysWithMeals, setSelectedDaysWithMeals] = useState<
    SelectedDayMeal[]
  >([]);
  const [ageGroup, setAgeGroup] = useState<string>("");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [lastAddedItemId, setLastAddedItemId] = useState<number | null>(null);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error" | "";
    show: boolean;
  }>({
    text: "",
    type: "",
    show: false,
  });

  const ticketPrices: TicketPrices = useMemo(
    () => ({
      adultFullMeal: 29.99,
      adultLunchMeal: 15.99,
      adultDinnerMeal: 24.99,
      childFullMeal: 15.99,
      childLunchMeal: 8.99,
      childDinnerMeal: 12.99,
      vegFood: 0,
      nonVegFood: 0,
    }),
    []
  );

  // Function to show transient messages
  const showMessageBox = useCallback(
    (text: string, type: "success" | "error") => {
      setMessage({ text, type, show: true });
      setTimeout(() => {
        setMessage({ text: "", type: "", show: false });
      }, 3000);
    },
    []
  );

  // Handle adding/removing days from selection
  const updateDaySelection = useCallback((day: string, checked: boolean) => {
    setSelectedDaysWithMeals((prev) => {
      if (checked) {
        return [...prev, { day, mealType: "", foodType: "" }];
      } else {
        return prev.filter((item) => item.day !== day);
      }
    });
  }, []);

  // Update meal type for a specific day
  const updateMealType = useCallback(
    (day: string, mealType: SelectedDayMeal["mealType"]) => {
      setSelectedDaysWithMeals((prev) =>
        prev.map((item) => (item.day === day ? { ...item, mealType } : item))
      );
    },
    []
  );

  // Update food type for a specific day
  const updateFoodType = useCallback(
    (day: string, foodType: SelectedDayMeal["foodType"]) => {
      setSelectedDaysWithMeals((prev) =>
        prev.map((item) => (item.day === day ? { ...item, foodType } : item))
      );
    },
    []
  );

  // Add current selection to cart
  const addToCart = useCallback(() => {
    if (!ageGroup) {
      showMessageBox("Please select an age group.", "error");
      return false;
    }
    if (selectedDaysWithMeals.length === 0) {
      showMessageBox("Please select at least one day.", "error");
      return false;
    }

    const isValid = selectedDaysWithMeals.every(
      (s) => s.mealType && s.foodType
    );
    if (!isValid) {
      showMessageBox(
        "Please select meal type and food preference for all chosen days.",
        "error"
      );
      return false;
    }

    let unitPricePerDay = 0; // Price for one selected day with its meal and food type

    selectedDaysWithMeals.forEach((selection) => {
      let dailyPrice = 0;

      if (ageGroup === "Adult") {
        switch (selection.mealType) {
          case "Full":
            dailyPrice = ticketPrices.adultFullMeal;
            break;
          case "Lunch":
            dailyPrice = ticketPrices.adultLunchMeal;
            break;
          case "Dinner":
            dailyPrice = ticketPrices.adultDinnerMeal;
            break;
        }
      } else {
        // Child
        switch (selection.mealType) {
          case "Full":
            dailyPrice = ticketPrices.childFullMeal;
            break;
          case "Lunch":
            dailyPrice = ticketPrices.childLunchMeal;
            break;
          case "Dinner":
            dailyPrice = ticketPrices.childDinnerMeal;
            break;
        }
      }
      unitPricePerDay += dailyPrice; // Sum prices for all selected days to get total unit price for this specific combo
    });

    const newItem: CartItem = {
      id: Date.now(),
      selections: [...selectedDaysWithMeals],
      ageGroup,
      quantity: 1, // Initialize quantity to 1
      unitPrice: unitPricePerDay, // Store the price of one instance of this complex ticket
      itemTotal: unitPricePerDay, // Initial item total
    };

    setCartItems((prevItems) => [...prevItems, newItem]);
    setLastAddedItemId(newItem.id);
    showMessageBox("Ticket(s) added to cart successfully!", "success");

    setSelectedDaysWithMeals([]);
    setAgeGroup("");
    return true;
  }, [selectedDaysWithMeals, ageGroup, ticketPrices, showMessageBox]);

  // Increment item quantity
  const incrementItemQuantity = useCallback((id: number) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: item.quantity + 1,
              itemTotal: (item.quantity + 1) * item.unitPrice,
            }
          : item
      )
    );
  }, []);

  // Decrement item quantity
  const decrementItemQuantity = useCallback((id: number) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id && item.quantity > 1
          ? {
              ...item,
              quantity: item.quantity - 1,
              itemTotal: (item.quantity - 1) * item.unitPrice,
            }
          : item
      )
    );
  }, []);

  // Remove item from cart
  const removeItem = useCallback(
    (id: number) => {
      setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
      showMessageBox("Item removed from cart.", "success");
    },
    [showMessageBox]
  );

  // Effect to clear the lastAddedItemId after a delay to remove highlight from cart item
  useEffect(() => {
    if (lastAddedItemId !== null) {
      const timer = setTimeout(() => {
        setLastAddedItemId(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [lastAddedItemId]);

  const contextValue = useMemo(
    () => ({
      selectedDaysWithMeals,
      ageGroup,
      cartItems,
      ticketPrices,
      updateDaySelection,
      updateMealType,
      updateFoodType,
      setAgeGroup,
      addToCart,
      removeItem,
      incrementItemQuantity,
      decrementItemQuantity,
      lastAddedItemId,
      message,
      showMessageBox,
    }),
    [
      selectedDaysWithMeals,
      ageGroup,
      cartItems,
      ticketPrices,
      updateDaySelection,
      updateMealType,
      updateFoodType,
      setAgeGroup,
      addToCart,
      removeItem,
      incrementItemQuantity,
      decrementItemQuantity,
      lastAddedItemId,
      message,
      showMessageBox,
    ]
  );

  return (
    <TicketContext.Provider value={contextValue}>
      {children}
    </TicketContext.Provider>
  );
};
