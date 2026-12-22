export interface Vacation {
    id: number;
    description: string;
    destination: string;
    destinationHe?: string | null; // optional Hebrew texts
    descriptionHe?: string | null;
    image: string;
    startDate: string;
    endDate: string;
    price: number;
    followersCount: number; // how many users follow it
    isFollowing: boolean;   // whether the logged-in user follows it
}
