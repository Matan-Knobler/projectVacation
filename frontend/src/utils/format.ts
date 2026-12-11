// "new york " -> "New York" (destinations are stored in mixed case)
export const destinationName = (destination: string) =>
  destination.trim().replace(/\b\w/g, (letter) => letter.toUpperCase());
