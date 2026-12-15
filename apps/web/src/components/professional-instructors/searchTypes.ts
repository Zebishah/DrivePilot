export type FiltersState = {
  coordinates: null | number[];
  areaRadius: number;
  rating: number;
  transmission: string | null;
  gender: string[] | null;
  price: number[];
  activeFilters: Record<string, unknown>;
  availability: string[];
  city: string;
  addressFilterApplied: boolean;
};
export interface PublicSlot {
  date: string;
  startTime: string;
  booked: boolean;
  status: string;
}
export interface PublicDay {
  date: string;
  availableSlots?: PublicSlot[];
}
export interface SearchInstructor {
  _id: string;
  id?: string;
  firstName: string;
  lastName: string;
  address?: string;
  location?: string;
  verificationStatus?: string;
  isPaymentReady?: boolean;
  rating?: number;
  reviewsCount?: number;
  profileImage?: string;
  availability?: PublicDay[];
  details?: {
    rate?: number;
    lessonDiscount?: number;
    degree?: string;
    car?: string;
    type?: string;
  };
}
