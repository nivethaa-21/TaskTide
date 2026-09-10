package com.example.demo.dto;

public class TeamMemberResponse {

    private Long id;
    private Long teamId;
    private Long userId;
    private String userName;
    private String memberRole;

    public TeamMemberResponse() {
    }

    public TeamMemberResponse(
            Long id,
            Long teamId,
            Long userId,
            String userName,
            String memberRole) {

        this.id = id;
        this.teamId = teamId;
        this.userId = userId;
        this.userName = userName;
        this.memberRole = memberRole;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getMemberRole() {
        return memberRole;
    }

    public void setMemberRole(String memberRole) {
        this.memberRole = memberRole;
    }
}