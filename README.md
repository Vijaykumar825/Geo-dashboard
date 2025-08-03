# Geo-Dashboard Application

This is a Next.js application that displays an interactive map dashboard. Users can draw polygons, which are then color-coded based on real-time weather data from the Open-Meteo API, controlled by a timeline slider and user-defined rules.

## ✨ Features

- **Interactive Timeline:** A 30-day hourly slider to select a specific time.
- **Interactive Map:** An pannable map powered by Leaflet.
- **Polygon Drawing:** Users can draw custom polygons (3-12 vertices) on the map.
- **Dynamic Coloring:** Polygons are colored based on their temperature data.
- **Custom Rules:** A sidebar allows users to define the color-coding rules, similar to Excel's conditional formatting.
- **Live API Data:** Fetches `temperature_2m` data from the Open-Meteo API.

## 🛠 Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **State Management:** Zustand
- **Mapping:** React-Leaflet (a wrapper for Leaflet.js)
- **UI Components:** Ant Design
- **Styling:** Basic CSS-in-JS and some utility classes (can be replaced with Tailwind if preferred).

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or yarn

### Setup and Run Instructions

1.  **Clone the repository:**

    ```bash
    git clone [https://github.com/your-username/geo-dashboard.git](https://github.com/your-username/geo-dashboard.git)
    cd geo-dashboard
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Run the development server:**

    ```bash
    npm run dev
    ```

4.  **Open your browser:**
    Navigate to [http://localhost:3000](http://localhost:3000) to see the application running.

### API Keys & Credentials

This project uses the **Open-Meteo API**, which is free and does not require an API key for non-commercial use. No special setup is needed for credentials.

## 📝 Design & Development Remarks

- **State Management:** Zustand was chosen for its simplicity and minimal boilerplate. It provides a centralized store that is easily accessible from any component via hooks, which is ideal for an application with highly interconnected state (timeline, polygons, rules).
- **Map Rendering:** Leaflet is not compatible with Server-Side Rendering (SSR). To solve this, the `MapComponent` is loaded dynamically using `next/dynamic` with `ssr: false`. This ensures the component only renders on the client side where the `window` object is available.
- **Data Fetching:** The primary data fetching logic is centralized in the main `page.tsx` component. `useEffect` hooks are used to trigger API calls when dependencies like the `timelineDate` or the number of `polygons` change. This keeps data flow predictable. A separate effect handles the application of color rules, decoupling the data-fetching logic from the data-display logic.
