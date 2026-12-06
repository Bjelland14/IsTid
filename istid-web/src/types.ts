export type TimeSlot = {
  start: string;
  end: string;
  isAvailable: boolean;
  activity: string | null;
};

export type SurfaceAvailability = {
  iceSurfaceId: number;
  iceSurfaceName: string;
  slots: TimeSlot[];
};