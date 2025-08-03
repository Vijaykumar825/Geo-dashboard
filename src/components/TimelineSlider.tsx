// src/components/TimelineSlider.tsx
'use client';

import { Slider } from 'antd';
import { useDashboardStore } from '@/store/useDashboardStore';
import { useMemo, useCallback } from 'react';

const TOTAL_DAYS = 30;
const HOURS_IN_DAY = 24;
const TOTAL_HOURS = TOTAL_DAYS * HOURS_IN_DAY;

const TimelineSlider = () => {
  const setTimelineDate = useDashboardStore((state) => state.setTimelineDate); // ✅ only subscribe to what you need

  const [startDate, todayIndex] = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() - 15);
    start.setHours(0, 0, 0, 0);
    const today = (new Date().getTime() - start.getTime()) / (1000 * 3600);
    return [start, Math.round(today)];
  }, []);

  const handleSliderChange = useCallback((hourOffset: number) => {
    const newDate = new Date(startDate);
    newDate.setHours(newDate.getHours() + hourOffset);
    setTimelineDate(newDate);
  }, [startDate, setTimelineDate]);

  return (
    <div style={{ padding: '20px' }}>
      <Slider
        min={0}
        max={TOTAL_HOURS - 1}
        defaultValue={todayIndex}
        onChange={handleSliderChange}
        tooltip={{
          formatter: (value) => {
            if (value === undefined) return '';
            const newDate = new Date(startDate);
            newDate.setHours(newDate.getHours() + value);
            return newDate.toLocaleString();
          },
        }}
      />
    </div>
  );
};

export default TimelineSlider;
