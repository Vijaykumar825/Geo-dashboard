// src/app/page.tsx
'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo } from 'react';
import TimelineSlider from '@/components/TimelineSlider';
import Sidebar from '@/components/Sidebar';
import { useDashboardStore, ColorRule } from '@/store/useDashboardStore';
import { fetchTemperatureForPolygon } from '@/lib/openMeteo';

// Main Dashboard component
export default function DashboardPage() {
  const { timelineDate, polygons, rules, updatePolygonData, updatePolygonColor } = useDashboardStore();

  // Dynamically import the MapComponent with SSR turned off
  const Map = useMemo(
    () =>
      dynamic(() => import('@/components/MapComponent'), {
        loading: () => <p>A map is loading...</p>,
        ssr: false,
      }),
    []
  );

  // This effect runs whenever the timeline or the list of polygons changes.
  // It fetches new data for all polygons.
  useEffect(() => {
    const fetchAllData = async () => {
      for (const polygon of polygons) {
        const temp = await fetchTemperatureForPolygon(polygon, timelineDate);
        if (temp !== undefined) {
          updatePolygonData(polygon.id, { temperature_2m: temp });
        }
      }
    };

    if (polygons.length > 0) {
      fetchAllData();
    }
  }, [timelineDate, polygons.length]); // Re-run if date changes or a polygon is added/removed

  // This effect runs whenever data or rules change.
  // It re-calculates the color for each polygon.
  useEffect(() => {
    // Sort rules: specific operators like '=' first, then ranges.
    // Crucially, sort descending for >= and ascending for <= to apply the "tightest" rule.
    const sortedRules = [...rules].sort((a, b) => {
        if (a.operator === '>=' || a.operator === '>') return b.value - a.value;
        if (a.operator === '<=' || a.operator === '<') return a.value - b.value;
        return 0;
    });

    const getColorForTemperature = (temp: number): string => {
        for (const rule of sortedRules) {
            switch (rule.operator) {
                case '>=': if (temp >= rule.value) return rule.color; break;
                case '>': if (temp > rule.value) return rule.color; break;
                case '<=': if (temp <= rule.value) return rule.color; break;
                case '<': if (temp < rule.value) return rule.color; break;
                case '=': if (temp === rule.value) return rule.color; break;
            }
        }
        return '#808080'; // Default gray if no rules match
    };

    polygons.forEach(polygon => {
      if (polygon.data?.temperature_2m !== undefined) {
        const newColor = getColorForTemperature(polygon.data.temperature_2m);
        if (polygon.color !== newColor) {
           updatePolygonColor(polygon.id, newColor);
        }
      }
    });

  }, [polygons, rules, updatePolygonColor]);

  return (
    <main style={{ display: 'grid', gridTemplateColumns: '350px 1fr', height: '100vh', width: '100vw' }}>
      <div style={{ gridColumn: '1 / 2', borderRight: '1px solid #e0e0e0' }}>
         <Sidebar />
      </div>
      <div style={{ gridColumn: '2 / 3', display: 'flex', flexDirection: 'column' }}>
        <TimelineSlider />
        <div style={{ flex: 1 }}>
          <Map />
        </div>
      </div>
    </main>
  );
}