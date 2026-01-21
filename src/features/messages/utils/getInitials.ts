/**
 * Get Initials Utility
 */

export function getInitials(fullName: string): string {
  return (
    fullName
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "CM"
  );
}
