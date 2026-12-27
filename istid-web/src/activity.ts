export type ActivityKind = "hockey" | "public" | "figure";

export const ACTIVITY_LABELS: Record<ActivityKind, string> = {
    hockey: "Ishockey",
    public: "Publikumsskøyting",
    figure: "Kunstløp",
};

export function activityKind(activity: string | null): ActivityKind | null {
    const text = (activity ?? "").toLowerCase();
    
    
    if (text.includes("publikum")) {
        return "public";
    }
   
    if (text.includes("kunstløp")) {
        return "figure";
    }
    return "hockey";
}