// src/lib/openMeteo.ts
import { PolygonData } from "@/store/useDashboardStore";

// Helper to format date to YYYY-MM-DD
const formatDate = (date: Date) => date.toISOString().split('T')[0];

export async function fetchTemperatureForPolygon(
  polygon: PolygonData,
  date: Date
): Promise<number | undefined> {
  const { lat, lng } = polygon.centroid;
  const requestedDateStr = formatDate(date);

  // Determine if we should use the forecast or archive API.
  // The forecast API is better for recent days (past and future).
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 7); // Set cutoff to 7 days ago
  cutoffDate.setHours(0, 0, 0, 0);

  const useForecastApi = date >= cutoffDate;

  const baseUrl = useForecastApi
    ? 'https://api.open-meteo.com/v1/forecast'
    : 'https://archive-api.open-meteo.com/v1/archive';
  
  // Construct the URL with only the necessary date parameters
  const apiUrl = `${baseUrl}?latitude=${lat}&longitude=${lng}&start_date=${requestedDateStr}&end_date=${requestedDateStr}&hourly=temperature_2m`;

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      const errorBody = await response.json();
      console.error(`API Error: ${response.status} for URL: ${apiUrl}`, errorBody);
      throw new Error('Network response was not ok');
    }
    
    const data = await response.json();
    const hour = date.getHours();
    
    if (data.hourly && data.hourly.temperature_2m && data.hourly.temperature_2m[hour] != null) {
      return data.hourly.temperature_2m[hour];
    }
    return undefined;
  } catch (error) {
    console.error(`Failed to fetch data for polygon ${polygon.id}:`, error);
    return undefined;
  }
}