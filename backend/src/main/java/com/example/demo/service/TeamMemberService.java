package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.model.TeamMember;
import com.example.demo.repository.TeamMemberRepository;

@Service
public class TeamMemberService {

    private final TeamMemberRepository repository;

    public TeamMemberService(TeamMemberRepository repository) {
        this.repository = repository;
    }

    public List<TeamMember> getMembersByTeam(Long teamId) {
        return repository.findByTeamId(teamId);
    }

    public TeamMember addMember(TeamMember teamMember) {
        return repository.save(teamMember);
    }

    public void deleteMember(Long id) {
        repository.deleteById(id);
    }
}