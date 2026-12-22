package com.tbilisi360.gamification;

import java.util.List;

public record CitizenScoreDto(
    String userId,
    String fullName,
    String avatarUrl,
    int reportsCount,
    int resolvedCount,
    int upvotesReceived,
    int points,
    String level,
    List<String> badges
) {
    public static String calculateLevel(int points) {
        if (points >= 1000) return "City Legend";
        if (points >= 500) return "District Guardian";
        if (points >= 250) return "Urban Activist";
        if (points >= 100) return "Active Citizen";
        return "Newcomer";
    }
}