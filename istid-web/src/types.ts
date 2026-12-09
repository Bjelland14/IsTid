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

export type IceSurface = {
  id: number;
  name: string;
  iceRinkId: number;
};

export type IceRink = {
  id: number;
  name: string;
  address: string;
  openingTime: string;
  closingTime: string;
  iceSurfaces: IceSurface[];
};