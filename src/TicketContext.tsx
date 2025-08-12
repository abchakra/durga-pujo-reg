import React, { createContext, useState, useEffect, useCallback, useMemo, ReactNode, useContext } from 'react'
import { initializeApp, FirebaseApp } from 'firebase/app'
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, Auth } from 'firebase/auth'
import {
  getFirestore,
  collection,
  addDoc,
  doc,
  deleteDoc,
  onSnapshot,
  query,
  Firestore,
  orderBy,
} from 'firebase/firestore'

// --- Global Variables (Provided by Canvas Environment) ---
// Ensure these are available when running in the Canvas environment.
// For local development, you might need to mock them or provide a default.
declare const __app_id: string | undefined
declare const __firebase_config: string | undefined
declare const __initial_auth_token: string | undefined

// --- Type Definitions ---
interface SelectedDayMeal {
  day: string // e.g., "Day 1 (Oct 10)"
  mealType: 'Full' | 'Lunch' | 'Dinner' | ''
  foodType: 'Vegetarian' | 'Non-Vegetarian' | ''
}

export interface CartItem {
  id: string // Changed to string for Firestore document ID
  selections: SelectedDayMeal[] // Array of selected day/meal/food configurations
  ageGroup: string
  itemTotal: number
  quantity: number
  unitPrice: number
}

interface TicketPrices {
  adultFullMeal: number
  adultLunchMeal: number
  adultDinnerMeal: number
  childFullMeal: number
  childLunchMeal: number
  childDinnerMeal: number
  vegFood: number
  nonVegFood: number
}

interface TicketContextType {
  selectedDaysWithMeals: SelectedDayMeal[]
  ageGroup: string
  cartItems: CartItem[]
  ticketPrices: TicketPrices
  updateDaySelection: (day: string, checked: boolean) => void
  updateMealType: (day: string, mealType: 'Full' | 'Lunch' | 'Dinner' | '') => void
  updateFoodType: (day: string, foodType: 'Vegetarian' | 'Non-Vegetarian' | '') => void
  setAgeGroup: (age: string) => void
  addToCart: () => boolean // Returns true if added successfully, false otherwise
  removeItem: (id: string) => void // ID is now string
  incrementItemQuantity: (id: string) => void // ID is now string
  decrementItemQuantity: (id: string) => void // ID is now string
  lastAddedItemId: string | null // ID is now string
  message: { text: string; type: 'success' | 'error' | ''; show: boolean }
  showMessageBox: (text: string, type: 'success' | 'error') => void
  userId: string | null // Expose userId
}

// --- Context Creation ---
export const TicketContext = createContext<TicketContextType | undefined>(undefined)

// --- Custom Hook to consume the context ---
export const useTicket = () => {
  const context = useContext(TicketContext)
  if (context === undefined) {
    throw new Error('useTicket must be used within a TicketProvider')
  }
  return context
}

// --- Provider Component ---
interface TicketProviderProps {
  children: ReactNode
}

export const TicketProvider: React.FC<TicketProviderProps> = ({ children }) => {
  const [firebaseApp, setFirebaseApp] = useState<FirebaseApp | null>(null)
  const [firestoreDb, setFirestoreDb] = useState<Firestore | null>(null)
  const [firebaseAuth, setFirebaseAuth] = useState<Auth | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false)

  const [selectedDaysWithMeals, setSelectedDaysWithMeals] = useState<SelectedDayMeal[]>([])
  const [ageGroup, setAgeGroup] = useState<string>('')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [lastAddedItemId, setLastAddedItemId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' | ''; show: boolean }>({
    text: '',
    type: '',
    show: false,
  })

  const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id'

  const ticketPrices: TicketPrices = useMemo(
    () => ({
      adultFullMeal: 40,
      adultLunchMeal: 25,
      adultDinnerMeal: 20,
      childFullMeal: 15.99,
      childLunchMeal: 8.99,
      childDinnerMeal: 12.99,
      vegFood: 0,
      nonVegFood: 0,
    }),
    []
  )

  // Function to show transient messages
  const showMessageBox = useCallback((text: string, type: 'success' | 'error') => {
    setMessage({ text, type, show: true })
    setTimeout(() => {
      setMessage({ text: '', type: '', show: false })
    }, 3000)
  }, [])

  // --- Firebase Initialization and Authentication ---
  useEffect(() => {
    try {
      const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {}
      if (Object.keys(firebaseConfig).length === 0) {
        console.error('Firebase config is missing or empty.')
        return
      }

      const app = initializeApp(firebaseConfig)
      const auth = getAuth(app)
      const db = getFirestore(app)

      setFirebaseApp(app)
      setFirebaseAuth(auth)
      setFirestoreDb(db)

      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          setUserId(user.uid)
          setIsAuthReady(true)
        } else {
          // Sign in anonymously if no custom token is provided or user is not logged in
          const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : undefined
          try {
            if (initialAuthToken) {
              await signInWithCustomToken(auth, initialAuthToken)
            } else {
              await signInAnonymously(auth)
            }
          } catch (signInError) {
            console.error('Firebase sign-in failed:', signInError)
            showMessageBox('Failed to sign in. Please try again.', 'error')
          }
          setIsAuthReady(true)
        }
      })

      return () => unsubscribe() // Cleanup auth listener
    } catch (error) {
      console.error('Error initializing Firebase:', error)
      showMessageBox('Error initializing application. Please refresh.', 'error')
    }
  }, [showMessageBox])

  // --- Firestore Data Fetching (Real-time updates) ---
  useEffect(() => {
    if (!firestoreDb || !userId || !isAuthReady) {
      return // Wait for Firebase and auth to be ready
    }

    const userCartCollectionRef = collection(firestoreDb, `artifacts/${appId}/users/${userId}/cartItems`)
    // Note: orderBy is removed to avoid potential index errors in Canvas environments.
    // Sorting will be done in memory if needed.
    const q = query(userCartCollectionRef)

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: CartItem[] = []
        snapshot.forEach((doc) => {
          const data = doc.data()
          // Ensure data matches CartItem interface
          items.push({
            id: doc.id, // Use Firestore doc ID as item ID
            selections: data.selections,
            ageGroup: data.ageGroup,
            itemTotal: data.itemTotal,
            quantity: data.quantity,
            unitPrice: data.unitPrice,
          } as CartItem) // Cast to CartItem to ensure type safety
        })
        setCartItems(items)
      },
      (error) => {
        console.error('Error fetching cart items:', error)
        showMessageBox('Failed to load cart items. Please try again.', 'error')
      }
    )

    return () => unsubscribe() // Cleanup snapshot listener
  }, [firestoreDb, userId, isAuthReady, appId, showMessageBox])

  // Handle adding/removing days from selection
  const updateDaySelection = useCallback((day: string, checked: boolean) => {
    setSelectedDaysWithMeals((prev) => {
      if (checked) {
        return [...prev, { day, mealType: '', foodType: '' }]
      } else {
        return prev.filter((item) => item.day !== day)
      }
    })
  }, [])

  // Update meal type for a specific day
  const updateMealType = useCallback((day: string, mealType: SelectedDayMeal['mealType']) => {
    setSelectedDaysWithMeals((prev) => prev.map((item) => (item.day === day ? { ...item, mealType } : item)))
  }, [])

  // Update food type for a specific day
  const updateFoodType = useCallback((day: string, foodType: SelectedDayMeal['foodType']) => {
    setSelectedDaysWithMeals((prev) => prev.map((item) => (item.day === day ? { ...item, foodType } : item)))
  }, [])

  // Add current selection to cart and save to Firestore
  const addToCart = useCallback(async () => {
    if (!firestoreDb || !userId) {
      showMessageBox('Database not ready. Please wait.', 'error')
      return false
    }

    if (!ageGroup) {
      showMessageBox('Please select an age group.', 'error')
      return false
    }
    if (selectedDaysWithMeals.length === 0) {
      showMessageBox('Please select at least one day.', 'error')
      return false
    }

    const isValid = selectedDaysWithMeals.every((s) => s.mealType && s.foodType)
    if (!isValid) {
      showMessageBox('Please select meal type and food preference for all chosen days.', 'error')
      return false
    }

    let unitPricePerDay = 0

    selectedDaysWithMeals.forEach((selection) => {
      let dailyPrice = 0

      if (ageGroup === 'Adult') {
        switch (selection.mealType) {
          case 'Full':
            dailyPrice = ticketPrices.adultFullMeal
            break
          case 'Lunch':
            dailyPrice = ticketPrices.adultLunchMeal
            break
          case 'Dinner':
            dailyPrice = ticketPrices.adultDinnerMeal
            break
        }
      } else {
        // Child
        switch (selection.mealType) {
          case 'Full':
            dailyPrice = ticketPrices.childFullMeal
            break
          case 'Lunch':
            dailyPrice = ticketPrices.childLunchMeal
            break
          case 'Dinner':
            dailyPrice = ticketPrices.childDinnerMeal
            break
        }
      }
      unitPricePerDay += dailyPrice
    })

    const newCartItemData = {
      selections: selectedDaysWithMeals,
      ageGroup,
      quantity: 1,
      unitPrice: unitPricePerDay,
      itemTotal: unitPricePerDay,
    }

    try {
      const docRef = await addDoc(
        collection(firestoreDb, `artifacts/${appId}/users/${userId}/cartItems`),
        newCartItemData
      )
      setLastAddedItemId(docRef.id) // Set the Firestore document ID for highlighting
      showMessageBox('Ticket(s) added to cart successfully!', 'success')

      // Reset form selections after adding to cart
      setSelectedDaysWithMeals([])
      setAgeGroup('')
      return true
    } catch (e) {
      console.error('Error adding document: ', e)
      showMessageBox('Failed to add ticket to cart. Please try again.', 'error')
      return false
    }
  }, [firestoreDb, userId, ageGroup, selectedDaysWithMeals, ticketPrices, showMessageBox, appId])

  // Increment item quantity and update in Firestore
  const incrementItemQuantity = useCallback(
    async (id: string) => {
      if (!firestoreDb || !userId) {
        showMessageBox('Database not ready.', 'error')
        return
      }
      try {
        const itemToUpdate = cartItems.find((item) => item.id === id)
        if (itemToUpdate) {
          const newQuantity = itemToUpdate.quantity + 1
          const newItemTotal = newQuantity * itemToUpdate.unitPrice
          await addDoc(collection(firestoreDb, `artifacts/${appId}/users/${userId}/cartItems`), {
            // Use addDoc as setDoc overwrites
            ...itemToUpdate,
            quantity: newQuantity,
            itemTotal: newItemTotal,
            id: undefined, // Don't include the ID in the document data itself
          })
          showMessageBox('Quantity updated!', 'success')
        }
      } catch (e) {
        console.error('Error incrementing quantity: ', e)
        showMessageBox('Failed to update quantity.', 'error')
      }
    },
    [firestoreDb, userId, cartItems, showMessageBox, appId]
  )

  // Decrement item quantity and update in Firestore
  const decrementItemQuantity = useCallback(
    async (id: string) => {
      if (!firestoreDb || !userId) {
        showMessageBox('Database not ready.', 'error')
        return
      }
      try {
        const itemToUpdate = cartItems.find((item) => item.id === id)
        if (itemToUpdate && itemToUpdate.quantity > 1) {
          const newQuantity = itemToUpdate.quantity - 1
          const newItemTotal = newQuantity * itemToUpdate.unitPrice
          await addDoc(collection(firestoreDb, `artifacts/${appId}/users/${userId}/cartItems`), {
            // Use addDoc as setDoc overwrites
            ...itemToUpdate,
            quantity: newQuantity,
            itemTotal: newItemTotal,
            id: undefined, // Don't include the ID in the document data itself
          })
          showMessageBox('Quantity updated!', 'success')
        } else if (itemToUpdate && itemToUpdate.quantity === 1) {
          // If quantity becomes 0, remove the item
          await removeItem(id)
        }
      } catch (e) {
        console.error('Error decrementing quantity: ', e)
        showMessageBox('Failed to update quantity.', 'error')
      }
    },
    [firestoreDb, userId, cartItems, showMessageBox, removeItem, appId]
  )

  // Remove item from cart and Firestore
  const removeItem = useCallback(
    async (id: string) => {
      if (!firestoreDb || !userId) {
        showMessageBox('Database not ready.', 'error')
        return
      }
      try {
        await deleteDoc(doc(firestoreDb, `artifacts/${appId}/users/${userId}/cartItems`, id))
        showMessageBox('Item removed from cart.', 'success')
      } catch (e) {
        console.error('Error removing document: ', e)
        showMessageBox('Failed to remove item.', 'error')
      }
    },
    [firestoreDb, userId, showMessageBox, appId]
  )

  // Effect to clear the lastAddedItemId after a delay to remove highlight from cart item
  useEffect(() => {
    if (lastAddedItemId !== null) {
      const timer = setTimeout(() => {
        setLastAddedItemId(null)
      }, 2000) // Highlight for 2 seconds
      return () => clearTimeout(timer)
    }
  }, [lastAddedItemId])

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
      userId, // Expose userId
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
      userId,
    ]
  )

  return <TicketContext.Provider value={contextValue}>{children}</TicketContext.Provider>
}
