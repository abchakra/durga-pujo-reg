import React, { useState, useMemo } from "react";

type FoodOption = "nonveg" | "veg";
type SessionOption = "Full Day" | "Morning" | "Evening";

type PujoDay = {
  day: string;
  sessions: SessionOption[];
};

const pujoDays: PujoDay[] = [
  { day: "Sosthi", sessions: ["Evening"] },
  { day: "Saptami", sessions: ["Full Day", "Morning", "Evening"] },
  { day: "Astomi", sessions: ["Full Day", "Morning", "Evening"] },
  { day: "Nobomi", sessions: ["Full Day", "Morning", "Evening"] },
  { day: "Doshomi", sessions: ["Morning"] },
];

interface FormData {
  name: string;
  email: string;
  mobile: string;
  adults: number;
  children6to12: number;
  childrenUpto6: number;
  food: FoodOption;
  selectedDays: { [day: string]: SessionOption | "" };
}

export default function EventRegistrationForm() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    mobile: "",
    adults: 1,
    children6to12: 0,
    childrenUpto6: 0,
    food: "nonveg",
    selectedDays: pujoDays.reduce((acc, day) => {
      acc[day.day] = "";
      return acc;
    }, {} as { [day: string]: SessionOption | "" }),
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name.includes("adults") || name.includes("children")
          ? Number(value)
          : value,
    }));
  };

  const handleDayChange = (day: string, value: SessionOption) => {
    setFormData((prev) => ({
      ...prev,
      selectedDays: {
        ...prev.selectedDays,
        [day]: value,
      },
    }));
  };

  const validateEmail = (email: string) => {
    const regex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
    return regex.test(email);
  };

  const totalCost = useMemo(() => {
    let total = 0;
    Object.values(formData.selectedDays).forEach((session) => {
      if (!session) return;
      let pricePerAdult = 0;
      let pricePerChild = 0;

      if (session === "Full Day") {
        pricePerAdult = 29;
        pricePerChild = 15;
      } else if (session === "Morning") {
        pricePerAdult = 15;
        pricePerChild = 8;
      } else if (session === "Evening") {
        pricePerAdult = 25;
        pricePerChild = 13;
      }
      total +=
        pricePerAdult * formData.adults +
        pricePerChild * formData.children6to12;
    });
    return total;
  }, [formData.selectedDays, formData.adults, formData.children6to12]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(formData.email)) {
      alert("Please enter a valid email address.");
      return;
    }
    console.log(formData);
    alert("Form submitted successfully!");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg mx-auto p-4 border rounded"
    >
      <h2 className="text-xl font-bold mb-4">Event Registration</h2>
      <input
        type="text"
        name="name"
        placeholder="Name"
        value={formData.name}
        onChange={handleChange}
        className="w-full p-2 border mb-2"
        required
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        className="w-full p-2 border mb-2"
        required
      />
      <input
        type="tel"
        name="mobile"
        placeholder="Mobile"
        value={formData.mobile}
        onChange={handleChange}
        className="w-full p-2 border mb-2"
        required
      />
      <input
        type="number"
        name="adults"
        placeholder="Number of Adults"
        value={formData.adults}
        onChange={handleChange}
        className="w-full p-2 border mb-2"
        min={1}
      />
      <input
        type="number"
        name="children6to12"
        placeholder="Children 6-12 years"
        value={formData.children6to12}
        onChange={handleChange}
        className="w-full p-2 border mb-2"
      />
      <input
        type="number"
        name="childrenUpto6"
        placeholder="Children upto 6 years"
        value={formData.childrenUpto6}
        onChange={handleChange}
        className="w-full p-2 border mb-2"
      />
      <select
        name="food"
        value={formData.food}
        onChange={handleChange}
        className="w-full p-2 border mb-2"
      >
        <option value="nonveg">Hindu Meat</option>
        <option value="veg">Vegan</option>
      </select>

      <h3 className="text-lg font-semibold mt-4 mb-2">
        Select Pujo Days & Time Slot
      </h3>
      {pujoDays.map((day) => (
        <div key={day.day} className="mb-2">
          <label className="block font-medium">{day.day}</label>
          <select
            value={formData.selectedDays[day.day]}
            onChange={(e) =>
              handleDayChange(day.day, e.target.value as SessionOption)
            }
            className="w-full p-2 border"
          >
            <option value="">-- Select --</option>
            {day.sessions.map((session) => (
              <option key={session} value={session}>
                {session}
              </option>
            ))}
          </select>
        </div>
      ))}

      <div className="text-lg font-bold mt-4">
        Total Amount: €{totalCost.toFixed(2)}
      </div>

      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 mt-4 rounded"
      >
        Submit
      </button>
    </form>
  );
}
