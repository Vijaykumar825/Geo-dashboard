// src/store/useDashboardStore.ts
import { create } from 'zustand';
import { LatLngExpression } from 'leaflet';

// Define the shape of a color rule
export interface ColorRule {
  id: string;
  operator: '>=' | '>' | '<=' | '<' | '=';
  value: number;
  color: string;
}

// Define the shape of a single polygon
export interface PolygonData {
  id: string;
  latlngs: LatLngExpression[];
  centroid: { lat: number; lng: number };
  data?: {
    temperature_2m?: number;
  };
  color: string;
}

// Define the state and actions for the store
interface DashboardState {
  timelineDate: Date;
  polygons: PolygonData[];
  rules: ColorRule[];
  setTimelineDate: (date: Date) => void;
  addPolygon: (polygon: Omit<PolygonData, 'id' | 'color'>) => void;
  deletePolygon: (id: string) => void;
  updatePolygonData: (id: string, data: PolygonData['data']) => void;
  updatePolygonColor: (id: string, color: string) => void;
  setRules: (rules: ColorRule[]) => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  // INITIAL STATE
  timelineDate: new Date(),
  polygons: [],
  rules: [ // Default rules as per the example
    { id: '1', operator: '<', value: 10, color: '#ff0000' }, // Red
    { id: '2', operator: '>=', value: 25, color: '#00ff00' }, // Green
    { id: '3', operator: '>=', value: 10, color: '#0000ff' }, // Blue (will be overridden by green if >= 25)
  ],

  // ACTIONS
  setTimelineDate: (date) => set({ timelineDate: date }),

  addPolygon: (newPolygon) => {
    const newId = `poly_${Date.now()}`;
    const polygonWithDefaults: PolygonData = {
      ...newPolygon,
      id: newId,
      color: '#808080', // Default color for new polygons
    };
    set((state) => ({ polygons: [...state.polygons, polygonWithDefaults] }));
  },

  deletePolygon: (id) => {
    set((state) => ({
      polygons: state.polygons.filter((p) => p.id !== id),
    }));
  },

  updatePolygonData: (id, data) => {
    set((state) => ({
      polygons: state.polygons.map((p) =>
        p.id === id ? { ...p, data: { ...p.data, ...data } } : p
      ),
    }));
  },

  updatePolygonColor: (id, color) => {
    set((state) => ({
      polygons: state.polygons.map((p) => (p.id === id ? { ...p, color } : p)),
    }));
  },
  
  setRules: (rules) => set({ rules }),
}));