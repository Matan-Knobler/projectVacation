export interface Vacation {
  id?: number;
  destination: string;
  description: string;
  destinationHe?: string | null;
  descriptionHe?: string | null;
  startDate: Date;
  endDate: Date;
  price: number;
  image: string;
}
