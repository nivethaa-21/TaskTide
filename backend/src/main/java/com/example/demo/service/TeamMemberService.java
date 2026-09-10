package com.example.demo.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.demo.dto.TeamMemberResponse;
import com.example.demo.model.TeamMember;
import com.example.demo.repository.TeamMemberRepository;

@Service
public class TeamMemberService {

    private final TeamMemberRepository repository;

    public TeamMemberService(TeamMemberRepository repository) {
        this.repository = repository;
    }

    public List<TeamMemberResponse> getMembersByTeam(Long teamId) {

        return repository.findByTeamId(teamId)
                .stream()
                .map(member -> new TeamMemberResponse(
                        member.getId(),
                        member.getTeam().getId(),
                        member.getUser().getId(),
                        member.getUser().getFullName(),
                        member.getMemberRole()
                ))
                .collect(Collectors.toList());
    }

    public TeamMember addMember(TeamMember teamMember) {
        return repository.save(teamMember);
    }

    public void deleteMember(Long id) {
        repository.deleteById(id);
    }
}