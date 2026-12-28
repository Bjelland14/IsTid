export type TimeSlot = {
  start: string;
  end: string;
  isAvailable: boolean;
  activity: string | null;
  isRestis: boolean;
  bookingId: number | null;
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

export type RestisSlot = {
  bookingId: number;
  iceRinkId: number;
  iceRinkName: string;
  iceSurfaceName: string;
  startTime: string;
  endTime: string;
  releasedAt: string | null;
};

export type IceNotification = {
  id: number;
  watchId: number;
  bookingId: number;
  email: string;
  message: string;
  createdAt: string;
};