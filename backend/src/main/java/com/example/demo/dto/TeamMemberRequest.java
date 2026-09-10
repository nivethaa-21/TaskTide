package com.example.demo.dto;

public class TeamMemberRequest {

    private Long teamId;
    private Long userId;
    private String memberRole;

    public TeamMemberRequest() {
    }

    public TeamMemberRequest(Long teamId, Long userId, String memberRole) {
        this.teamId = teamId;
        this.userId = userId;
        this.memberRole = memberRole;
    }

    public Long getTeamId() {
        return teamId;
    }

    public void setTeamId(Long teamId) {
        this.teamId = teamId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getMemberRole() {
        return memberRole;
    }

    public void setMemberRole(String memberRole) {
        this.memberRole = memberRole;
    }
}