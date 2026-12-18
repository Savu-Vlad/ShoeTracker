
// Text shown after the shoe's name, e.g. "reached 500 km: start looking for a new pair"
export function getMilestoneMessage(milestoneMeters: number): string {
    const reached = "reached " + milestoneMeters / 1000 + " km";

    if (milestoneMeters === 300_000) {
        return reached + ": starting to show wear";
    }

    if (milestoneMeters === 500_000) {
        return reached + ": start looking for a new pair";
    }

    if (milestoneMeters === 700_000) {
        return reached + ": time to replace them";
    }

    // A milestone without its own text
    return reached;
}
