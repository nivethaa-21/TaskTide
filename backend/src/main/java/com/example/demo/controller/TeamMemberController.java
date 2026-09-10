package com.example.demo.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.TeamMemberResponse;
import com.example.demo.model.TeamMember;
import com.example.demo.service.TeamMemberService;

@RestController
@RequestMapping("/api/team-members")
@CrossOrigin(origins = "*")
public class TeamMemberController {

    private final TeamMemberService service;

    public TeamMemberController(TeamMemberService service) {
        this.service = service;
    }

    @GetMapping("/team/{teamId}")
    public List<TeamMemberResponse> getMembersByTeam(
            @PathVariable Long teamId) {

        return service.getMembersByTeam(teamId);
    }

    @PostMapping
    public TeamMember addMember(
            @RequestBody TeamMember teamMember) {

        return service.addMember(teamMember);
    }

    @DeleteMapping("/{id}")
    public void deleteMember(
            @PathVariable Long id) {

        service.deleteMember(id);
    }
}