export async function fetchTemperatureForPolygon(polygon: number[][], date: Date) {
  const latitudes = polygon.map(p => p[1]);
  const longitudes = polygon.map(p => p[0]);

  const avgLat = latitudes.reduce((a, b) => a + b, 0) / latitudes.length;
  const avgLon = longitudes.reduce((a, b) => a + b, 0) / longitudes.length;

  const startDate = new Date().toISOString().split('T')[0]; // today
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 14); // 14 days ahead
  const endDateStr = endDate.toISOString().split('T')[0];

  const API_URL = `https://api.open-meteo.com/v1/forecast?latitude=${avgLat}&longitude=${avgLon}&start_date=${startDate}&end_date=${endDateStr}&hourly=temperature_2m`;

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Network response was not ok');

    const data = await res.json();
    return data.hourly; // or handle as per your usage
  } catch (err) {
    console.error('Error fetching temperature:', err);
    return null;
  }
}
