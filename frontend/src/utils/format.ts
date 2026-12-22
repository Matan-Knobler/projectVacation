// "new york " -> "New York" (destinations are stored in mixed case)
export const destinationName = (destination: string) =>
  destination.trim().replace(/\b\w/g, (letter) => letter.toUpperCase());

// Today as "YYYY-MM-DD" in the visitor's time zone, to compare with dates as plain text
export const today = () => new Date().toLocaleDateString('en-CA');
