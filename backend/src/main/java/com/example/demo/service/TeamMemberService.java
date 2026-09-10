package com.example.demo.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.TeamMemberResponse;
import com.example.demo.dto.TeamMemberRequest;
import com.example.demo.model.Team;
import com.example.demo.model.TeamMember;
import com.example.demo.model.User;
import com.example.demo.repository.TeamMemberRepository;
import com.example.demo.repository.TeamRepository;
import com.example.demo.repository.UserRepository;

@Service
public class TeamMemberService {

    private final TeamMemberRepository repository;
    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public TeamMemberService(
            TeamMemberRepository repository,
            TeamRepository teamRepository,
            UserRepository userRepository) {

        this.repository = repository;
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
    }

    // Get all members of a team
    public List<TeamMemberResponse> getMembersByTeam(Long teamId) {

        return repository.findByTeamId(teamId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // Add a member to a team
    @Transactional
    public TeamMemberResponse addMember(TeamMemberRequest request) {

        if (request.getTeamId() == null || request.getUserId() == null) {
            throw new IllegalArgumentException(
                    "Team ID and User ID are required"
            );
        }

        if (request.getMemberRole() == null ||
                request.getMemberRole().trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Member role is required"
            );
        }

        Team team = teamRepository.findById(request.getTeamId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Team not found")
                );

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        // Prevent duplicate membership
        if (repository.existsByTeam_IdAndUser_Id(
                request.getTeamId(),
                request.getUserId())) {

            throw new IllegalArgumentException(
                    "User is already a member of this team"
            );
        }

        String role = request.getMemberRole()
                .trim()
                .toUpperCase();

        // Only one team lead is allowed
        if ("LEAD".equals(role)) {

            repository.findByTeam_IdAndMemberRole(
                    request.getTeamId(),
                    "LEAD"
            ).ifPresent(existingLead -> {

                existingLead.setMemberRole("MEMBER");
                repository.save(existingLead);
            });
        }

        TeamMember teamMember = new TeamMember();

        teamMember.setTeam(team);
        teamMember.setUser(user);
        teamMember.setMemberRole(role);

        TeamMember savedMember = repository.save(teamMember);

        return toResponse(savedMember);
    }

    // Change member role
    @Transactional
    public TeamMemberResponse updateMemberRole(
            Long id,
            String newRole) {

        if (newRole == null || newRole.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Member role is required"
            );
        }

        TeamMember member = repository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Team member not found"
                        )
                );

        String role = newRole.trim().toUpperCase();

        // If changing someone to LEAD,
        // change the existing lead to MEMBER
        if ("LEAD".equals(role)) {

            repository.findByTeam_IdAndMemberRole(
                    member.getTeam().getId(),
                    "LEAD"
            ).ifPresent(existingLead -> {

                if (!existingLead.getId().equals(member.getId())) {
                    existingLead.setMemberRole("MEMBER");
                    repository.save(existingLead);
                }
            });
        }

        member.setMemberRole(role);

        TeamMember updatedMember = repository.save(member);

        return toResponse(updatedMember);
    }

    // Remove member from team
    @Transactional
    public void deleteMember(Long id) {

        if (!repository.existsById(id)) {
            throw new IllegalArgumentException(
                    "Team member not found"
            );
        }

        repository.deleteById(id);
    }

    // Convert entity to safe response
    private TeamMemberResponse toResponse(
            TeamMember member) {

        User user = member.getUser();
        Team team = member.getTeam();

        String userName = user.getFullName();

        if (userName == null || userName.trim().isEmpty()) {
            userName = user.getUsername();
        }

        return new TeamMemberResponse(
                member.getId(),
                team.getId(),
                user.getId(),
                userName,
                member.getMemberRole()
        );
    }
}