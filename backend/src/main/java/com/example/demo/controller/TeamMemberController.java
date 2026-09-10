package com.example.demo.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.TeamMemberRequest;
import com.example.demo.dto.TeamMemberResponse;
import com.example.demo.service.TeamMemberService;

@RestController
@RequestMapping("/api/team-members")
@CrossOrigin(origins = "*")
public class TeamMemberController {

    private final TeamMemberService service;

    public TeamMemberController(TeamMemberService service) {
        this.service = service;
    }

    // Get all members of a particular team
    @GetMapping("/team/{teamId}")
    public List<TeamMemberResponse> getMembersByTeam(
            @PathVariable Long teamId) {

        return service.getMembersByTeam(teamId);
    }

    // Add a member to a team
    @PostMapping
    public ResponseEntity<TeamMemberResponse> addMember(
            @RequestBody TeamMemberRequest request) {

        return ResponseEntity.ok(service.addMember(request));
    }

    // Change member role
    @PutMapping("/{id}")
    public ResponseEntity<TeamMemberResponse> updateMemberRole(
            @PathVariable Long id,
            @RequestBody TeamMemberRequest request) {

        return ResponseEntity.ok(
                service.updateMemberRole(id, request.getMemberRole())
        );
    }

    // Remove member from team
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMember(
            @PathVariable Long id) {

        service.deleteMember(id);

        return ResponseEntity.noContent().build();
    }
}